import { CheckCircle2, Clock, PackageCheck } from "lucide-react";
import type { LearningRoadmap } from "../types/roadmap";

interface Props {
  roadmap: LearningRoadmap;
}

// Named LearningRoadmapView because a component called LearningRoadmap
// would clash with the LearningRoadmap type imported above.
export default function LearningRoadmapView({ roadmap }: Props) {
  const weeks = [...roadmap.weeks].sort((a, b) => a.week - b.week);

  return (
    <section className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-6 text-white">
        <h2 className="text-2xl font-bold">
          Your 30-Day Learning Roadmap
        </h2>

        <p className="mt-2 text-sm leading-6 text-indigo-100">
          {roadmap.goal}
        </p>

        <p className="mt-3 text-sm font-semibold">
          Target role: {roadmap.targetRole} · {roadmap.totalDuration}
        </p>
      </div>

      {weeks.map((week) => (
        <div
          key={week.week}
          className="rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h3 className="text-lg font-bold">
            Week {week.week}: {week.title}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {week.objective}
          </p>

          <div className="mt-4 space-y-3">
            {[...week.tasks].sort((a, b) => a.day - b.day).map((task) => (
              <div
                key={task.day}
                className="rounded-xl bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="font-semibold">
                    <span className="text-indigo-600">Day {task.day}:</span> {task.task}
                  </h4>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-slate-500">
                    <Clock size={13} /> {task.estimatedHours} h
                  </span>
                </div>

                <p className="mt-2 flex gap-1.5 text-sm text-slate-700">
                  <PackageCheck size={16} className="mt-0.5 shrink-0 text-indigo-600" />
                  <span><strong>Deliverable:</strong> {task.deliverable}</span>
                </p>

                <p className="mt-1 flex gap-1.5 text-sm text-slate-600">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                  <span><strong>Completion criteria:</strong> {task.completionCriteria}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
