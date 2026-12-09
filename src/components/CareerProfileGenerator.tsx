import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle,
  FileText,
  FolderGit2,
  GraduationCap,
  Heart,
  Sparkles,
  Target,
  Wrench,
} from "lucide-react";
import { useAuth } from "../AuthContext";
import { useCareerData } from "../CareerDataContext";
import { generateCareerProfile } from "../services/careerService";
import { saveCareerProfile } from "../services/firestoreService";
import type { StoredCareerProfile } from "../types/career";
import { Card, ErrorBox, LoadingState, PrimaryButton, Tags } from "./ui";

type Props = {
  /** Text extracted from the uploaded CV. Empty until a CV is uploaded. */
  cvText: string;
  /** Name of the uploaded CV file, saved with the profile. */
  fileName: string;
};

export default function CareerProfileGenerator({ cvText, fileName }: Props) {
  const { user } = useAuth();
  const { profile, setProfile, loading: loadingSaved } = useCareerData();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    setError("");
    setJustSaved(false);

    try {
      if (!user) {
        throw new Error("Please log in before saving your profile.");
      }

      const generated = await generateCareerProfile(cvText);
      console.log("Generated career profile:", generated);

      await saveCareerProfile(user.uid, generated, fileName);

      setProfile({ ...generated, sourceFileName: fileName });
      setJustSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate your profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="ombre-border">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[calc(1.5rem-1px)] bg-white p-6">
          <div>
            <h3 className="text-base font-bold text-ink-900">AI career profile</h3>
            <p className="mt-1 text-sm text-slate-500">
              {cvText
                ? "Generate a structured profile from your uploaded CV. It is saved to your account."
                : profile
                  ? "Upload a new CV above to replace your saved profile."
                  : "Upload your CV above to generate a profile."}
            </p>
          </div>

          <PrimaryButton
            onClick={handleGenerate}
            disabled={!cvText}
            loading={loading}
            icon={<Sparkles size={17} />}
          >
            {loading ? "Analyzing your CV…" : "Generate AI profile"}
          </PrimaryButton>
        </div>
      </div>

      <ErrorBox message={error} />

      {justSaved && (
        <div className="animate-rise flex flex-wrap items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700 ring-1 ring-emerald-600/10">
          <CheckCircle size={18} />
          Profile saved to your account.
          <Link to="/recommendations" className="inline-flex items-center gap-1 font-semibold hover:underline">
            See career recommendations <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {loadingSaved && !profile ? (
        <LoadingState text="Loading your saved profile…" />
      ) : (
        profile && <ProfileView profile={profile} />
      )}
    </section>
  );
}

function ProfileView({ profile }: { profile: StoredCareerProfile }) {
  const initials =
    profile.fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "CV";

  return (
    <div className="stagger space-y-6">
      {/* Identity banner */}
      <div className="bg-ombre-animated relative overflow-hidden rounded-3xl p-7 text-white shadow-xl shadow-blue-500/20">
        <div className="dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/15 font-display text-2xl font-extrabold ring-1 ring-white/30 backdrop-blur">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="eyebrow text-white/70">Career profile</p>
            <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">{profile.fullName || "Name not found in CV"}</h2>
            {profile.sourceFileName && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-white/65">
                <FileText size={13} /> Generated from {profile.sourceFileName}
              </p>
            )}
          </div>
        </div>
        <p className="relative mt-5 max-w-3xl text-sm leading-6 text-white/85">
          {profile.professionalSummary || "No summary could be generated from the CV."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* At a glance */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-2 lg:self-start">
          <Card title="Suggested roles" icon={<Target size={15} />}>
            <Tags items={profile.suggestedRoles} tone="solid" />
          </Card>
          <Card title="Technical skills" icon={<Wrench size={15} />}>
            <Tags items={profile.technicalSkills} />
          </Card>
          <Card title="Soft skills" icon={<Heart size={15} />}>
            <Tags items={profile.softSkills} tone="green" />
          </Card>
          <Card title="Certifications" icon={<Award size={15} />}>
            <Tags items={profile.certifications} tone="neutral" />
          </Card>
          <Card title="Interests" icon={<Sparkles size={15} />}>
            <Tags items={profile.interests} tone="neutral" />
          </Card>
        </div>

        {/* Detail timelines */}
        <div className="space-y-6 lg:col-span-3">
          <Card title="Experience" icon={<BriefcaseBusiness size={15} />}>
            <Timeline empty={profile.experience.length === 0}>
              {profile.experience.map((job, i) => (
                <TimelineItem
                  key={i}
                  title={job.jobTitle || "Role not specified"}
                  meta={[job.organization, job.duration].filter(Boolean).join(" · ")}
                  body={job.description}
                />
              ))}
            </Timeline>
          </Card>

          <Card title="Education" icon={<GraduationCap size={15} />}>
            <Timeline empty={profile.education.length === 0}>
              {profile.education.map((edu, i) => (
                <TimelineItem
                  key={i}
                  title={edu.degree || "Degree not specified"}
                  meta={[edu.institution, edu.graduationYear].filter(Boolean).join(" · ")}
                />
              ))}
            </Timeline>
          </Card>

          <Card title="Projects" icon={<FolderGit2 size={15} />}>
            {profile.projects.length === 0 ? (
              <p className="text-sm text-slate-400">Not found in CV.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {profile.projects.map((project, i) => (
                  <div key={i} className="rounded-2xl border border-slate-100 bg-white/70 p-4 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                    <p className="font-semibold text-ink-900">{project.name || "Untitled project"}</p>
                    {project.description && (
                      <p className="mt-1 text-sm leading-6 text-slate-600">{project.description}</p>
                    )}
                    {project.technologies.length > 0 && (
                      <div className="mt-3">
                        <Tags items={project.technologies} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Timeline({ empty, children }: { empty: boolean; children: ReactNode }) {
  if (empty) return <p className="text-sm text-slate-400">Not found in CV.</p>;
  return <ol className="relative space-y-6 border-l-2 border-slate-100 pl-6">{children}</ol>;
}

function TimelineItem({ title, meta, body }: { title: string; meta?: string; body?: string }) {
  return (
    <li className="relative">
      <span className="bg-ombre absolute -left-[1.95rem] top-1 h-3.5 w-3.5 rounded-full ring-4 ring-white" aria-hidden="true" />
      <p className="font-semibold text-ink-900">{title}</p>
      {meta && <p className="text-sm text-slate-500">{meta}</p>}
      {body && <p className="mt-1.5 text-sm leading-6 text-slate-600">{body}</p>}
    </li>
  );
}
