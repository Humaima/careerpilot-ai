import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, CircleDashed, ListChecks, Route, Sparkles } from "lucide-react";
import { useAuth } from "../AuthContext";
import { useCareerData } from "../CareerDataContext";
import { generateCareerRecommendations } from "../services/recommendationService";
import { saveLatestRecommendations } from "../services/firestoreService";
import type { CareerRecommendation } from "../types/recommendations";
import {
  ErrorBox,
  LoadingState,
  NeedsProfile,
  Page,
  PrimaryButton,
  ScoreBadge,
  Tags,
} from "../components/ui";

export default function RecommendationsPage() {
  const { user } = useAuth();
  const { profile, recommendations, setRecommendations, loading: loadingSaved } = useCareerData();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    if (!profile) return;

    setLoading(true);
    setError("");

    try {
      if (!user) throw new Error("Please log in first.");

      const result = await generateCareerRecommendations(profile);
      console.log("Generated recommendations:", result);

      await saveLatestRecommendations(user.uid, result.recommendations);
      setRecommendations(result.recommendations);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate recommendations.");
    } finally {
      setLoading(false);
    }
  }

  if (loadingSaved) return <Page><LoadingState /></Page>;
  if (!profile) return <Page><NeedsProfile feature="Career recommendations" /></Page>;

  return (
    <Page>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-xl font-bold">Recommended Career Paths</h2>
          <p className="mt-1 text-sm text-slate-500">
            Based on your saved profile{profile.fullName ? ` for ${profile.fullName}` : ""}.
            Scores show profile alignment, not hiring probability.
          </p>
        </div>

        <PrimaryButton
          onClick={handleGenerate}
          loading={loading}
          icon={<Sparkles size={17} />}
        >
          {loading
            ? "Finding career paths…"
            : recommendations ? "Regenerate" : "Generate recommendations"}
        </PrimaryButton>
      </div>

      <ErrorBox message={error} />

      {recommendations && recommendations.length === 0 && (
        <p className="text-sm text-slate-500">
          No recommendations could be made from your profile. Try adding more detail to your CV.
        </p>
      )}

      {recommendations?.map((rec) => (
        <RecommendationCard key={rec.role} rec={rec} />
      ))}
    </Page>
  );
}

function RecommendationCard({ rec }: { rec: CareerRecommendation }) {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-lg font-semibold">{rec.role}</h3>
        <ScoreBadge score={rec.matchScore} label="profile match" />
      </div>

      <div className="mt-3 h-2 rounded-full bg-slate-100">
        <div
          className="h-2 rounded-full bg-indigo-600"
          style={{ width: `${Math.round(rec.matchScore)}%` }}
        />
      </div>

      <p className="mt-4 text-sm leading-6 text-slate-600">{rec.reason}</p>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
            <CheckCircle2 size={14} /> Matching skills
          </p>
          <Tags items={rec.matchingSkills} tone="green" emptyText="None listed." />
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-700">
            <CircleDashed size={14} /> Skills to develop
          </p>
          <Tags items={rec.missingSkills} tone="amber" emptyText="None listed." />
        </div>
      </div>

      {rec.recommendedNextSteps.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <ListChecks size={14} /> Next steps
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
            {rec.recommendedNextSteps.map((step, i) => <li key={i}>{step}</li>)}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={() => navigate(`/roadmap?role=${encodeURIComponent(rec.role)}`)}
        className="mt-5 flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
      >
        <Route size={16} />
        Build a 30-day roadmap for this role
      </button>
    </div>
  );
}
