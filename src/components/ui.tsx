import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, LoaderCircle, UserRound } from "lucide-react";

export function Page({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className={`mx-auto space-y-6 p-5 md:p-8 ${wide ? "max-w-7xl" : "max-w-4xl"}`}>
      {children}
    </div>
  );
}

export function Card({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-semibold">
          {icon && <span className="text-indigo-600">{icon}</span>}
          {title}
        </h3>
        {action}
      </div>
      {children}
    </div>
  );
}

type TagTone = "indigo" | "solid" | "green" | "amber" | "red";

const toneClass: Record<TagTone, string> = {
  indigo: "bg-indigo-50 text-indigo-700",
  solid: "bg-indigo-600 text-white",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-rose-50 text-rose-700",
};

export function Tags({
  items,
  tone = "indigo",
  emptyText = "Not found in CV.",
}: {
  items: string[];
  tone?: TagTone;
  emptyText?: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-400">{emptyText}</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span key={`${item}-${i}`} className={`rounded-full px-3 py-1 text-xs font-medium ${toneClass[tone]}`}>
          {item}
        </span>
      ))}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
      <AlertCircle size={18} className="shrink-0" />
      {message}
    </div>
  );
}

export function PrimaryButton({
  onClick,
  disabled,
  loading,
  icon,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? <LoaderCircle size={17} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}

export function LoadingState({ text = "Loading your saved data…" }: { text?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
      <LoaderCircle size={18} className="animate-spin text-indigo-600" />
      {text}
    </div>
  );
}

/** Shown on pages that need a saved career profile first. */
export function NeedsProfile({ feature }: { feature: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/50 p-8 text-center">
      <UserRound className="mx-auto mb-3 text-indigo-600" size={32} />
      <h3 className="font-semibold">Create your career profile first</h3>
      <p className="mt-1 text-sm text-slate-500">
        {feature} uses your saved career profile. Upload your CV to generate one.
      </p>
      <Link
        to="/profile"
        className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Go to My Career Profile
      </Link>
    </div>
  );
}

export function ScoreBadge({ score, label }: { score: number; label: string }) {
  const rounded = Math.round(score);
  const tone =
    rounded >= 75 ? "bg-emerald-50 text-emerald-700"
    : rounded >= 50 ? "bg-indigo-50 text-indigo-700"
    : "bg-amber-50 text-amber-700";

  return (
    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>
      {rounded}% {label}
    </span>
  );
}
