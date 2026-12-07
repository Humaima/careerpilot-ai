
import { useState } from "react";
import {
  LayoutDashboard,
  UserRound,
  BriefcaseBusiness,
  Route,
  FileText,
  MessageSquareText,
  Settings,
  Bell,
  Search,
  Sparkles,
  ArrowUpRight,
  Target,
  BookOpen,
  TrendingUp,
  Menu,
  X,
} from "lucide-react";
import GeminiTest from "./components/GeminiTest";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Career Profile", icon: UserRound },
  { name: "Career Recommendations", icon: Target },
  { name: "Job Analyzer", icon: BriefcaseBusiness },
  { name: "Learning Roadmap", icon: Route },
  { name: "CV Assistant", icon: FileText },
  { name: "Interview Preparation", icon: MessageSquareText },
];

const skills = [
  { name: "Python", level: 90 },
  { name: "Machine Learning", level: 80 },
  { name: "NLP", level: 75 },
  { name: "RAG", level: 85 },
];

const careers = [
  {
    title: "AI Engineer",
    score: 88,
    description: "Build intelligent applications and AI-powered systems.",
    skills: "Python · LLMs · RAG",
  },
  {
    title: "Machine Learning Engineer",
    score: 82,
    description: "Develop, train, and deploy machine learning models.",
    skills: "Python · ML · MLOps",
  },
  {
    title: "NLP Engineer",
    score: 79,
    description: "Build language-processing and generative AI systems.",
    skills: "NLP · Transformers · LLMs",
  },
];

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white p-5 transition-transform lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>

        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Sparkles size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">CareerPilot</h1>
            <p className="text-xs text-slate-500">AI Career Intelligence</p>
          </div>

          <button className="ml-auto lg:hidden" onClick={() => setMobileMenu(false)}>
            <X />
          </button>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="flex-1 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActivePage(item.name);
                  setMobileMenu(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                  active
                    ? "bg-indigo-50 font-semibold text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => setActivePage("Settings")}
          className="flex items-center gap-3 border-t border-slate-100 pt-5 text-sm text-slate-600"
        >
          <Settings size={18} />
          Settings
        </button>
      </aside>

      {/* Main area */}
      <main className="min-h-screen lg:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-8">

          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setMobileMenu(true)}>
              <Menu />
            </button>

            <div>
              <h2 className="font-semibold">{activePage}</h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Your personal career development workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
              <Search size={19} />
            </button>

            <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-indigo-500" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              CP
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <div className="mx-auto max-w-7xl space-y-7 p-5 md:p-8">

          <section>
            <p className="mb-2 text-sm font-medium text-indigo-600">
              YOUR CAREER JOURNEY STARTS HERE
            </p>

            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Welcome to CareerPilot! 👋
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Understand your potential. Identify your gaps. Build your future.
            </p>
          </section>

          {/* AI banner */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-6 text-white md:p-8">
            <div className="relative z-10 max-w-xl">
              <div className="mb-4 flex items-center gap-2 text-sm text-indigo-100">
                <Sparkles size={17} />
                CareerPilot Intelligence
              </div>

              <h2 className="text-2xl font-bold md:text-3xl">
                Your next career move starts with clarity.
              </h2>

              <p className="mt-3 text-sm leading-6 text-indigo-100">
                Let AI analyze your skills, discover suitable career paths,
                and create a personalized learning roadmap.
              </p>

              <button
                onClick={() => setActivePage("My Career Profile")}
                className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                Build My Career Profile
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-24 right-24 h-64 w-64 rounded-full border-[30px] border-white/10" />
          </section>

          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {[
              { title: "Career Readiness", value: "76%", icon: Target, color: "text-indigo-600", bg: "bg-indigo-50" },
              { title: "Skills Identified", value: "12", icon: TrendingUp, color: "text-blue-600", bg: "bg-blue-50" },
              { title: "Career Matches", value: "5", icon: BriefcaseBusiness, color: "text-violet-600", bg: "bg-violet-50" },
              { title: "Learning Progress", value: "35%", icon: BookOpen, color: "text-emerald-600", bg: "bg-emerald-50" },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                    <Icon size={20} />
                  </div>
                  <p className="text-sm text-slate-500">{stat.title}</p>
                  <h3 className="mt-1 text-2xl font-bold">{stat.value}</h3>
                </div>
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
                Sample profile data — replace with your real analysis.
              </p>

              <div className="mt-7 space-y-6">
                {skills.map((skill) => (
                  <div key={skill.name}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium">{skill.name}</span>
                      <span className="text-slate-500">{skill.level}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Careers */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Recommended Career Paths</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Illustrative recommendations for the demo profile.
                  </p>
                </div>
                <Sparkles size={20} className="text-indigo-600" />
              </div>

              <div className="mt-5 space-y-3">
                {careers.map((career) => (
                  <div key={career.title} className="rounded-xl border border-slate-100 p-4 hover:border-indigo-200">
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="font-semibold">{career.title}</h4>
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {career.score}% match
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">
                      {career.description}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {career.skills}
                    </p>
                  </div>
                ))}
              </div>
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

            <div className="mt-5 rounded-xl bg-slate-50 p-5">
              <p className="text-sm font-semibold">Become a Job-Ready AI Engineer</p>
              <p className="mt-1 text-xs text-slate-500">
                Example roadmap · 30 days
              </p>
              <div className="mt-4 h-2 rounded-full bg-slate-200">
                <div className="h-2 w-[35%] rounded-full bg-indigo-600" />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                35% completed
              </p>
            </div>
          </section>

          <footer className="pb-5 text-center text-xs text-slate-400">
            CareerPilot AI · Navigate your career with intelligence.
          </footer>

        </div>
      </main>
    </div>
  );
}
