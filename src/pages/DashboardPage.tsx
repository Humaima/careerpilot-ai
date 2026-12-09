// src/pages/DashboardPage.tsx
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Route,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import GeminiTest from "../components/GeminiTest";
import { useCareerData } from "../CareerDataContext";
import { Card, ErrorBox, IconBadge, ProgressBar, ScoreRing, Tags } from "../components/ui";

type DashboardPageProps = {
  /** Called when the "Build My Career Profile" button is clicked. */
  onBuildProfile?: () => void;
};

export default function DashboardPage({ onBuildProfile }: DashboardPageProps) {
  const { profile, recommendations, jobAnalysis, roadmap, loading, loadError } = useCareerData();

  const firstName = profile?.fullName.split(" ")[0];
  const topMatch = recommendations?.[0];

  // The four steps of the CareerPilot journey, from real saved data.
  const journey: { label: string; done: boolean; to: string; icon: LucideIcon }[] = [
    { label: "Career profile", done: Boolean(profile), to: "/profile", icon: UserRound },
    { label: "Career paths", done: Boolean(recommendations?.length), to: "/recommendations", icon: Target },
    { label: "Job analysis", done: Boolean(jobAnalysis), to: "/analyzer", icon: BriefcaseBusiness },
    { label: "30-day roadmap", done: Boolean(roadmap), to: "/roadmap", icon: Route },
  ];
  const completed = journey.filter((step) => step.done).length;
  const nextStep = journey.find((step) => !step.done);

  const stats: { title: string; value: string; hint: string; to: string; icon: LucideIcon }[] = [
    {
      title: "Skills identified",
      value: profile ? String(profile.technicalSkills.length + profile.softSkills.length) : "—",
      hint: profile ? "Extracted from your CV" : "Upload your CV",
      to: "/profile",
      icon: TrendingUp,
    },
    {
      title: "Career matches",
      value: recommendations ? String(recommendations.length) : "—",
      hint: topMatch ? `Top: ${topMatch.role}` : "Generate recommendations",
      to: "/recommendations",
      icon: Target,
    },
    {
      title: "Job alignment",
      value: jobAnalysis ? `${Math.round(jobAnalysis.skillsAlignmentScore)}` : "—",
      hint: jobAnalysis?.jobTitle || "Analyze a job description",
      to: "/analyzer",
      icon: BriefcaseBusiness,
    },
    {
      title: "Roadmap",
      value: roadmap ? "30d" : "—",
      hint: roadmap?.targetRole || "Generate your roadmap",
      to: "/roadmap",
      icon: Route,
    },
  ];

  return (
    <div className="stagger mx-auto max-w-7xl space-y-6 px-4 pb-12 pt-6 md:px-8">

      <ErrorBox message={loadError} />

      {/* Row 1: hero + journey tracker */}
      <section className="grid gap-6 lg:grid-cols-3">

        {/* Hero */}
        <div className="bg-ombre-animated relative overflow-hidden rounded-3xl p-7 text-white shadow-xl shadow-blue-500/20 md:p-9 lg:col-span-2">
          <div className="dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="animate-float absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-violet-400/30 blur-3xl" aria-hidden="true" />

          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow flex items-center gap-2 text-white/75">
                <Sparkles size={14} /> CareerPilot Intelligence
              </p>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight md:text-4xl">
                {firstName ? `Welcome back, ${firstName}.` : "Your next career move starts with clarity."}
              </h1>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/80">
                {profile?.professionalSummary ||
                  "Let AI analyze your skills, discover suitable career paths, and create a personalized 30-day learning roadmap."}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onBuildProfile}
                  className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-ink-900 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {profile ? "View my profile" : "Build my career profile"}
                  <ArrowUpRight size={16} />
                </button>
                {nextStep && profile && (
                  <Link
                    to={nextStep.to}
                    className="flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/25"
                  >
                    Next: {nextStep.label} <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>

            {topMatch && (
              <div className="flex shrink-0 flex-col items-center rounded-3xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur">
                <ScoreRing score={topMatch.matchScore} size={132} stroke={11} label="match" light />
                <p className="mt-3 max-w-[10rem] text-center text-sm font-semibold">{topMatch.role}</p>
                <p className="text-[11px] text-white/65">Top career path</p>
              </div>
            )}
          </div>
        </div>

        {/* Journey tracker */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow text-slate-400">Your journey</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-ink-900">
                {loading ? "…" : `${completed} of ${journey.length}`}
                <span className="ml-1 text-sm font-semibold text-slate-400">steps done</span>
              </p>
            </div>
            <ScoreRing score={(completed / journey.length) * 100} size={64} stroke={7} />
          </div>

          <ol className="relative mt-6 space-y-1">
            {journey.map((step, i) => {
              const Icon = step.icon;
              return (
                <li key={step.label} className="relative">
                  {i < journey.length - 1 && (
                    <span
                      className={`absolute left-[1.15rem] top-10 h-4 w-0.5 ${step.done ? "bg-ombre" : "bg-slate-200"}`}
                      aria-hidden="true"
                    />
                  )}
                  <Link
                    to={step.to}
                    className="group flex items-center gap-3 rounded-2xl p-1.5 transition hover:bg-slate-50"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                        step.done ? "bg-ombre text-white shadow-md shadow-blue-500/25" : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {step.done ? <Check size={16} strokeWidth={3} /> : <Icon size={16} />}
                    </span>
                    <span className={`flex-1 text-sm ${step.done ? "font-semibold text-ink-900" : "text-slate-500"}`}>
                      {step.label}
                    </span>
                    <ArrowRight size={15} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-ombre-2" />
                  </Link>
                </li>
              );
            })}
          </ol>
        </Card>
      </section>

      {/* Row 2: stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.title} to={stat.to} className="surface surface-hover group p-5">
              <div className="flex items-start justify-between">
                <IconBadge><Icon size={19} /></IconBadge>
                <ArrowUpRight size={16} className="text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ombre-2" />
              </div>
              <p className="mt-5 font-display text-3xl font-extrabold text-ink-900">
                {loading ? <span className="skeleton inline-block h-8 w-12 align-middle" /> : stat.value}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-600">{stat.title}</p>
              <p className="mt-0.5 truncate text-xs text-slate-400">{stat.hint}</p>
            </Link>
          );
        })}
      </section>

      {/* Row 3: skills + career paths */}
      <section className="grid gap-6 xl:grid-cols-5">
        <Card title="Skills overview" icon={<Wrench size={15} />} className="xl:col-span-2">
          {profile ? (
            <div className="space-y-5">
              <div>
                <p className="eyebrow mb-2 text-slate-400">Technical</p>
                <Tags items={profile.technicalSkills} />
              </div>
              <div>
                <p className="eyebrow mb-2 text-slate-400">Soft skills</p>
                <Tags items={profile.softSkills} tone="green" />
              </div>
            </div>
          ) : (
            <EmptyLink to="/profile" text="Upload your CV to see your skills" />
          )}
        </Card>

        <Card
          title="Recommended career paths"
          icon={<Target size={15} />}
          className="xl:col-span-3"
          action={
            recommendations?.length ? (
              <Link to="/recommendations" className="text-xs font-semibold text-ombre-2 hover:underline">
                View all
              </Link>
            ) : undefined
          }
        >
          {recommendations && recommendations.length > 0 ? (
            <div className="space-y-3">
              {recommendations.slice(0, 3).map((rec) => (
                <div
                  key={rec.role}
                  className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white/70 p-4 transition hover:border-blue-200 hover:bg-white"
                >
                  <ScoreRing score={rec.matchScore} size={54} stroke={6} />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-ink-900">{rec.role}</h4>
                    <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">{rec.reason}</p>
                    {rec.missingSkills.length > 0 && (
                      <p className="mt-1 truncate text-xs text-slate-400">
                        To develop: {rec.missingSkills.slice(0, 3).join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              <p className="text-[11px] text-slate-400">Scores show profile alignment, not hiring probability.</p>
            </div>
          ) : (
            <EmptyLink
              to={profile ? "/recommendations" : "/profile"}
              text={profile ? "Generate career recommendations" : "Create your profile first"}
            />
          )}
        </Card>
      </section>

      {/* Row 4: roadmap timeline */}
      <Card
        title="Your learning journey"
        icon={<Route size={15} />}
        action={
          roadmap ? (
            <Link to="/roadmap" className="text-xs font-semibold text-ombre-2 hover:underline">
              Open roadmap
            </Link>
          ) : undefined
        }
      >
        {roadmap ? (
          <div>
            <p className="font-semibold text-ink-900">{roadmap.goal || `Become a job-ready ${roadmap.targetRole}`}</p>
            <p className="mt-1 text-xs text-slate-500">{roadmap.targetRole} · {roadmap.totalDuration}</p>

            <div className="relative mt-6">
              <div className="absolute left-0 right-0 top-4 hidden md:block">
                <ProgressBar value={100} />
              </div>
              <ol className="relative grid gap-4 md:grid-cols-4">
                {[...roadmap.weeks].sort((a, b) => a.week - b.week).map((week) => (
                  <li key={week.week}>
                    <span className="bg-ombre flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white ring-4 ring-white">
                      {week.week}
                    </span>
                    <p className="mt-3 text-sm font-semibold text-ink-900">{week.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{week.objective}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ) : (
          <EmptyLink
            to={profile ? "/roadmap" : "/profile"}
            text={profile ? "Generate your 30-day roadmap" : "Create your profile first"}
          />
        )}
      </Card>

      {/* Day 2 Gemini connectivity test, tucked away */}
      <details className="surface group p-5">
        <summary className="cursor-pointer list-none text-sm font-semibold text-slate-500 group-open:mb-4">
          Developer tools · Gemini connection test
        </summary>
        <GeminiTest />
      </details>

      <footer className="pt-2 text-center text-xs text-slate-400">
        CareerPilot AI · Navigate your career with intelligence.
      </footer>
    </div>
  );
}

function EmptyLink({ to, text }: { to: string; text: string }) {
  return (
    <Link
      to={to}
      className="group flex items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 p-8 text-sm font-semibold text-ombre-2 transition hover:border-blue-300 hover:bg-blue-50/40"
    >
      {text}
      <ArrowRight size={16} className="transition group-hover:translate-x-1" />
    </Link>
  );
}
