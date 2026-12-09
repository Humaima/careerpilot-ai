import { useState } from "react";
import { CheckCircle2, Clock, PackageCheck, Target } from "lucide-react";
import type { LearningRoadmap } from "../types/roadmap";

interface Props {
  roadmap: LearningRoadmap;
}

// Named LearningRoadmapView because a component called LearningRoadmap
// would clash with the LearningRoadmap type imported above.
export default function LearningRoadmapView({ roadmap }: Props) {
  const weeks = [...roadmap.weeks].sort((a, b) => a.week - b.week);
  const [activeWeek, setActiveWeek] = useState(weeks[0]?.week ?? 1);
  const week = weeks.find((w) => w.week === activeWeek) ?? weeks[0];

  const totalHours = weeks
    .flatMap((w) => w.tasks)
    .reduce((sum, task) => sum + task.estimatedHours, 0);

  return (
    <section className="stagger space-y-6">
      {/* Overview banner */}
      <div className="bg-ombre-animated relative overflow-hidden rounded-3xl p-7 text-white shadow-xl shadow-blue-500/20">
        <div className="dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2 text-white/70">
            <Target size={14} /> Target role · {roadmap.targetRole}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">Your 30-Day Learning Roadmap</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-white/85">{roadmap.goal}</p>

          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <Stat value={roadmap.totalDuration} label="duration" />
            <Stat value={String(weeks.length)} label="weeks" />
            <Stat value={`${Math.round(totalHours)} h`} label="estimated effort" />
          </div>
        </div>
      </div>

      {/* Week tabs */}
      <div role="tablist" aria-label="Roadmap weeks" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {weeks.map((w) => {
          const active = w.week === activeWeek;
          const days = w.tasks.map((t) => t.day);
          return (
            <button
              key={w.week}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveWeek(w.week)}
              className={`rounded-2xl p-4 text-left transition-all duration-300 ${
                active
                  ? "bg-ombre text-white shadow-lg shadow-blue-500/25"
                  : "surface surface-hover text-ink-900"
              }`}
            >
              <span className={`eyebrow ${active ? "text-white/75" : "text-ombre-2"}`}>
                Week {w.week} · Days {Math.min(...days)}–{Math.max(...days)}
              </span>
              <span className="mt-1.5 line-clamp-2 block text-sm font-semibold">{w.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active week */}
      {week && (
        <div key={week.week} role="tabpanel" className="surface animate-rise p-6 md:p-7">
          <h3 className="text-xl font-bold text-ink-900">
            Week {week.week}: {week.title}
          </h3>
          <p className="mt-1 text-sm text-slate-500">{week.objective}</p>

          <ol className="relative mt-6 space-y-4 border-l-2 border-slate-100 pl-7">
            {[...week.tasks].sort((a, b) => a.day - b.day).map((task) => (
              <li key={task.day} className="relative">
                <span className="bg-ombre absolute -left-[2.85rem] top-0 flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ring-4 ring-white">
                  {task.day}
                </span>

                <div className="rounded-2xl border border-slate-100 bg-white/70 p-4 transition hover:border-blue-200 hover:shadow-md">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="font-semibold text-ink-900">
                      <span className="text-ombre">Day {task.day}:</span> {task.task}
                    </h4>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      <Clock size={12} /> {task.estimatedHours} h
                    </span>
                  </div>

                  <p className="mt-3 flex gap-2 text-sm text-slate-700">
                    <PackageCheck size={16} className="mt-0.5 shrink-0 text-blue-600" />
                    <span><strong>Deliverable:</strong> {task.deliverable}</span>
                  </p>

                  <p className="mt-1.5 flex gap-2 text-sm text-slate-600">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                    <span><strong>Completion criteria:</strong> {task.completionCriteria}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <span className="rounded-2xl bg-white/12 px-4 py-2 ring-1 ring-white/20 backdrop-blur">
      <strong className="font-display text-base">{value}</strong>{" "}
      <span className="text-white/70">{label}</span>
    </span>
  );
}
