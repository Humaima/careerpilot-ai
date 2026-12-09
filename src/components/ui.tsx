import { useId, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, LoaderCircle, UserRound } from "lucide-react";

/** Page wrapper: width, padding and staggered entrance for its children. */
export function Page({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className={`stagger mx-auto space-y-6 px-4 pb-12 pt-6 md:px-8 ${wide ? "max-w-7xl" : "max-w-5xl"}`}>
      {children}
    </div>
  );
}

/** Large page title with an ombre accent word and an optional action. */
export function PageHeader({
  eyebrow,
  title,
  accent,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  /** Part of the title shown in the ombre gradient. */
  accent?: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-2xl">
        <p className="eyebrow text-ombre-2">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold text-ink-900 md:text-4xl">
          {title} {accent && <span className="text-ombre">{accent}</span>}
        </h1>
        {description && <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>}
      </div>
      {action}
    </header>
  );
}

/** Rounded square with an ombre fill, for icons. */
export function IconBadge({ children, size = "md" }: { children: ReactNode; size?: "sm" | "md" | "lg" }) {
  const box = size === "sm" ? "h-8 w-8 rounded-lg" : size === "lg" ? "h-12 w-12 rounded-2xl" : "h-10 w-10 rounded-xl";
  return (
    <span className={`bg-ombre flex shrink-0 items-center justify-center text-white shadow-lg shadow-blue-500/20 ${box}`}>
      {children}
    </span>
  );
}

export function Card({
  title,
  icon,
  action,
  children,
  className = "",
  hover = false,
}: {
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div className={`surface p-6 ${hover ? "surface-hover" : ""} ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-3 text-base font-bold text-ink-900">
            {icon && <IconBadge size="sm">{icon}</IconBadge>}
            {title}
          </h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

type TagTone = "brand" | "solid" | "green" | "amber" | "red" | "neutral";

const toneClass: Record<TagTone, string> = {
  brand: "bg-ombre-soft text-ink-800 ring-1 ring-blue-500/10",
  solid: "bg-ombre text-white shadow-sm shadow-blue-500/20",
  green: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/10",
  red: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/10",
  neutral: "bg-slate-100 text-slate-600",
};

export function Tags({
  items,
  tone = "brand",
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
        <span
          key={`${item}-${i}`}
          className={`rounded-full px-3 py-1 text-xs font-medium transition hover:-translate-y-0.5 ${toneClass[tone]}`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="animate-rise flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-700">
      <AlertCircle size={18} className="mt-0.5 shrink-0" />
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
    <button type="button" onClick={onClick} disabled={disabled || loading} className="btn-primary">
      {loading ? <LoaderCircle size={17} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}

/** Shimmering placeholder shown while saved data loads. */
export function LoadingState({ text = "Loading your saved data…" }: { text?: string }) {
  return (
    <div className="surface space-y-4 p-6" aria-busy="true">
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={16} className="animate-spin text-ombre-2" />
        {text}
      </p>
      <div className="skeleton h-5 w-2/3" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-5/6" />
    </div>
  );
}

/** Shown on pages that need a saved career profile first. */
export function NeedsProfile({ feature }: { feature: string }) {
  return (
    <div className="ombre-border">
      <div className="surface relative overflow-hidden rounded-[calc(1.5rem-1px)] p-10 text-center">
        <div className="bg-ombre-soft absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <div className="animate-float mx-auto mb-5 w-fit">
            <IconBadge size="lg"><UserRound size={24} /></IconBadge>
          </div>
          <h3 className="text-xl font-bold text-ink-900">Create your career profile first</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            {feature} uses your saved career profile. Upload your CV to generate one. It takes about a minute.
          </p>
          <Link to="/profile" className="btn-primary mt-6">
            Go to My Career Profile <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ScoreBadge({ score, label }: { score: number; label: string }) {
  const rounded = Math.round(score);
  const tone =
    rounded >= 75 ? "bg-emerald-50 text-emerald-700 ring-emerald-600/15"
    : rounded >= 50 ? "bg-blue-50 text-blue-700 ring-blue-600/15"
    : "bg-amber-50 text-amber-700 ring-amber-600/15";

  return (
    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${tone}`}>
      {rounded}% {label}
    </span>
  );
}

/** Circular score with an ombre stroke that draws itself in. */
export function ScoreRing({
  score,
  size = 120,
  stroke = 10,
  label,
  light = false,
}: {
  score: number;
  size?: number;
  stroke?: number;
  label?: string;
  /** White text and track, for use on gradient backgrounds. */
  light?: boolean;
}) {
  const gradientId = useId();
  const value = Math.max(0, Math.min(100, Math.round(score)));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={light ? "#ffffff" : "#0d9488"} />
            <stop offset="55%" stopColor={light ? "#c7d2fe" : "#2563eb"} />
            <stop offset="100%" stopColor={light ? "#ddd6fe" : "#7c3aed"} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          stroke={light ? "rgb(255 255 255 / 0.18)" : "#e8ecf4"}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke={`url(#${gradientId})`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="ring-animate"
          style={{ "--ring-circ": circumference } as CSSProperties}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-display font-extrabold ${light ? "text-white" : "text-ink-900"}`} style={{ fontSize: size * 0.26 }}>
          {value}
        </span>
        {label && (
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${light ? "text-white/70" : "text-slate-400"}`}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

/** Horizontal ombre progress bar that grows in. */
export function ProgressBar({ value, light = false }: { value: number; light?: boolean }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`h-2 overflow-hidden rounded-full ${light ? "bg-white/20" : "bg-slate-100"}`}>
      <div
        className={`bar-animate h-full rounded-full ${light ? "bg-white" : "bg-ombre"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
