// src/pages/DashboardPage.tsx
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Route,
  Sparkles,
  ArrowUpRight,
  Target,
  TrendingUp,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import GeminiTest from "../components/GeminiTest";
import { logOut } from "../auth";
import { useCareerData } from "../CareerDataContext";
import { ErrorBox, ScoreBadge, Tags } from "../components/ui";

type DashboardPageProps = {
  /** Called when the "Build My Career Profile" button is clicked. */
  onBuildProfile?: () => void;
};

export default function DashboardPage({ onBuildProfile }: DashboardPageProps) {
  const { profile, recommendations, jobAnalysis, roadmap, loading, loadError } = useCareerData();

  const firstName = profile?.fullName.split(" ")[0];
  const skillCount = profile
    ? profile.technicalSkills.length + profile.softSkills.length
    : null;

  const stats: {
    title: string;
    value: string;
    hint: string;
    to: string;
    icon: LucideIcon;
    color: string;
    bg: string;
  }[] = [
    {
      title: "Skills Identified",
      value: skillCount !== null ? String(skillCount) : "—",
      hint: profile ? "From your CV" : "Upload your CV",
      to: "/profile",
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Career Matches",
      value: recommendations ? String(recommendations.length) : "—",
      hint: recommendations?.[0] ? `Top: ${recommendations[0].role}` : "Generate recommendations",
      to: "/recommendations",
      icon: Target,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "Latest Job Alignment",
      value: jobAnalysis ? `${Math.round(jobAnalysis.skillsAlignmentScore)}/100` : "—",
      hint: jobAnalysis?.jobTitle || "Analyze a job description",
      to: "/analyzer",
      icon: BriefcaseBusiness,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      title: "Learning Roadmap",
      value: roadmap ? "30 days" : "—",
      hint: roadmap?.targetRole || "Generate your roadmap",
      to: "/roadmap",
      icon: Route,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">

      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-indigo-600">
            YOUR CAREER JOURNEY STARTS HERE
          </p>

          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            {firstName ? `Welcome back, ${firstName}! 👋` : "Welcome to CareerPilot! 👋"}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Understand your potential. Identify your gaps. Build your future.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void logOut()}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </section>

      <ErrorBox message={loadError} />

      {/* AI banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-6 text-white md:p-8">
        <div className="relative z-10 max-w-xl">
          <div className="mb-4 flex items-center gap-2 text-sm text-indigo-100">
            <Sparkles size={17} />
            CareerPilot Intelligence
          </div>

          <h2 className="text-2xl font-bold md:text-3xl">
            {profile
              ? "Your career profile is ready."
              : "Your next career move starts with clarity."}
          </h2>

          <p className="mt-3 text-sm leading-6 text-indigo-100">
            {profile
              ? profile.professionalSummary ||
                "Explore career paths, compare job descriptions and follow your 30-day roadmap."
              : "Let AI analyze your skills, discover suitable career paths, and create a personalized learning roadmap."}
          </p>

          <button
            type="button"
            onClick={onBuildProfile}
            className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            {profile ? "View My Career Profile" : "Build My Career Profile"}
            <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-24 right-24 h-64 w-64 rounded-full border-[30px] border-white/10" />
      </section>

      {/* Statistics — each card links to its feature */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              key={stat.title}
              to={stat.to}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-sm"
            >
              <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                <Icon size={20} />
              </div>
              <p className="text-sm text-slate-500">{stat.title}</p>
              <h3 className="mt-1 text-2xl font-bold">{loading ? "…" : stat.value}</h3>
              <p className="mt-1 truncate text-xs text-slate-400">{stat.hint}</p>
            </Link>
          );
        })}
      </section>

      <GeminiTest />

      {/* Lower dashboard */}
      <section className="grid gap-6 xl:grid-cols-5">

        {/* Skills */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <h3 className="font-semibold">Your Skills Overview</h3>
          <p className="mt-1 text-xs text-slate-500">
            {profile ? "Extracted from your CV." : "Upload your CV to see your skills here."}
          </p>

          {profile ? (
            <div className="mt-5 space-y-5">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Technical</p>
                <Tags items={profile.technicalSkills} />
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Soft skills</p>
                <Tags items={profile.softSkills} tone="green" />
              </div>
            </div>
          ) : (
            <EmptyLink to="/profile" text="Upload your CV" />
          )}
        </div>

        {/* Careers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Recommended Career Paths</h3>
              <p className="mt-1 text-xs text-slate-500">
                Scores show profile alignment, not hiring probability.
              </p>
            </div>
            <Sparkles size={20} className="text-indigo-600" />
          </div>

          {recommendations && recommendations.length > 0 ? (
            <div className="mt-5 space-y-3">
              {recommendations.slice(0, 3).map((rec) => (
                <div key={rec.role} className="rounded-xl border border-slate-100 p-4 hover:border-indigo-200">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold">{rec.role}</h4>
                    <ScoreBadge score={rec.matchScore} label="match" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-500">{rec.reason}</p>
                  {rec.missingSkills.length > 0 && (
                    <p className="mt-2 text-xs text-slate-400">
                      Skills to develop: {rec.missingSkills.slice(0, 3).join(" · ")}
                    </p>
                  )}
                </div>
              ))}
              <Link to="/recommendations" className="inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                View all recommendations →
              </Link>
            </div>
          ) : (
            <EmptyLink
              to={profile ? "/recommendations" : "/profile"}
              text={profile ? "Generate career recommendations" : "Create your profile first"}
            />
          )}
        </div>
      </section>

      {/* Roadmap preview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Your Learning Journey</h3>
            <p className="mt-1 text-xs text-slate-500">
              A preview of your personalized roadmap.
            </p>
          </div>
          <Route size={20} className="text-indigo-600" />
        </div>

        {roadmap ? (
          <div className="mt-5 rounded-xl bg-slate-50 p-5">
            <p className="text-sm font-semibold">{roadmap.goal || `Become a job-ready ${roadmap.targetRole}`}</p>
            <p className="mt-1 text-xs text-slate-500">
              {roadmap.targetRole} · {roadmap.totalDuration}
            </p>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {[...roadmap.weeks].sort((a, b) => a.week - b.week).map((week) => (
                <li key={week.week} className="rounded-lg bg-white p-3 text-sm">
                  <span className="text-xs font-semibold text-indigo-600">Week {week.week}</span>
                  <p className="mt-1 font-medium">{week.title}</p>
                </li>
              ))}
            </ol>
            <Link to="/roadmap" className="mt-4 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-800">
              Open full roadmap →
            </Link>
          </div>
        ) : (
          <EmptyLink
            to={profile ? "/roadmap" : "/profile"}
            text={profile ? "Generate your 30-day roadmap" : "Create your profile first"}
          />
        )}
      </section>

      <footer className="pb-5 text-center text-xs text-slate-400">
        CareerPilot AI · Navigate your career with intelligence.
      </footer>

    </div>
  );
}

function EmptyLink({ to, text }: { to: string; text: string }) {
  return (
    <Link
      to={to}
      className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 p-6 text-sm font-medium text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/50"
    >
      {text}
      <ArrowUpRight size={16} />
    </Link>
  );
}
