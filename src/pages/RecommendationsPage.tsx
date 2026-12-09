import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, CircleDashed, ListChecks, Sparkles } from "lucide-react";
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
  PageHeader,
  PrimaryButton,
  ScoreRing,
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

  const header = (
    <PageHeader
      eyebrow="Step 2 · Career paths"
      title="Recommended career"
      accent="paths"
      description={
        <>
          Based on your saved profile{profile?.fullName ? ` for ${profile.fullName}` : ""}.
          Scores show how well your profile aligns with each role, not your chance of being hired.
        </>
      }
      action={
        profile && (
          <PrimaryButton onClick={handleGenerate} loading={loading} icon={<Sparkles size={17} />}>
            {loading ? "Finding career paths…" : recommendations ? "Regenerate" : "Generate recommendations"}
          </PrimaryButton>
        )
      }
    />
  );

  if (loadingSaved) return <Page>{header}<LoadingState /></Page>;
  if (!profile) return <Page>{header}<NeedsProfile feature="Career recommendations" /></Page>;

  return (
    <Page>
      {header}

      <ErrorBox message={error} />

      {loading && !recommendations && <LoadingState text="Gemini is comparing your profile with career paths…" />}

      {recommendations && recommendations.length === 0 && (
        <p className="text-sm text-slate-500">
          No recommendations could be made from your profile. Try adding more detail to your CV.
        </p>
      )}

      {recommendations?.map((rec, i) => (
        <RecommendationCard key={rec.role} rec={rec} rank={i + 1} />
      ))}
    </Page>
  );
}

function RecommendationCard({ rec, rank }: { rec: CareerRecommendation; rank: number }) {
  const navigate = useNavigate();

  return (
    <article className="surface surface-hover overflow-hidden">
      <div className="flex flex-col gap-6 p-6 md:flex-row md:items-start">
        {/* Score column */}
        <div className="flex items-center gap-4 md:w-44 md:flex-col md:items-center md:text-center">
          <ScoreRing score={rec.matchScore} size={112} label="match" />
          <span className="eyebrow rounded-full bg-slate-100 px-3 py-1 text-slate-500">#{rank} path</span>
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold text-ink-900">{rec.role}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{rec.reason}</p>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <p className="eyebrow mb-2 flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 size={14} /> Matching skills
              </p>
              <Tags items={rec.matchingSkills} tone="green" emptyText="None listed." />
            </div>
            <div>
              <p className="eyebrow mb-2 flex items-center gap-1.5 text-amber-700">
                <CircleDashed size={14} /> Skills to develop
              </p>
              <Tags items={rec.missingSkills} tone="amber" emptyText="None listed." />
            </div>
          </div>

          {rec.recommendedNextSteps.length > 0 && (
            <div className="bg-ombre-soft mt-5 rounded-2xl p-4">
              <p className="eyebrow mb-2 flex items-center gap-1.5 text-ink-800">
                <ListChecks size={14} /> Next steps
              </p>
              <ol className="space-y-1.5 text-sm text-slate-700">
                {rec.recommendedNextSteps.map((step, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-ombre font-bold">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate(`/roadmap?role=${encodeURIComponent(rec.role)}`)}
        className="group flex w-full items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-3.5 text-sm font-semibold text-ombre-2 transition hover:bg-blue-50/60"
      >
        Build a 30-day roadmap for this role
        <ArrowRight size={16} className="transition group-hover:translate-x-1" />
      </button>
    </article>
  );
}
