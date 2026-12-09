import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  BriefcaseBusiness,
  CheckCircle,
  FolderGit2,
  GraduationCap,
  Heart,
  Sparkles,
  Target,
  UserRound,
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <h3 className="font-semibold">AI career profile</h3>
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

      <ErrorBox message={error} />

      {justSaved && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={18} />
          Profile saved to your account.
          <Link to="/recommendations" className="font-semibold underline">
            See career recommendations →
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
  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-6 text-white">
        <div className="flex items-center gap-2 text-sm text-indigo-100">
          <UserRound size={17} />
          Candidate
          {profile.sourceFileName && (
            <span className="ml-auto text-xs text-indigo-200">From {profile.sourceFileName}</span>
          )}
        </div>
        <h2 className="mt-2 text-2xl font-bold">{profile.fullName || "Name not found in CV"}</h2>
        <p className="mt-3 text-sm leading-6 text-indigo-100">
          {profile.professionalSummary || "No summary could be generated from the CV."}
        </p>
      </div>

      <Card title="Suggested roles" icon={<Target size={18} />}>
        <Tags items={profile.suggestedRoles} tone="solid" />
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Technical skills" icon={<Wrench size={18} />}>
          <Tags items={profile.technicalSkills} />
        </Card>
        <Card title="Soft skills" icon={<Heart size={18} />}>
          <Tags items={profile.softSkills} />
        </Card>
      </div>

      <Card title="Education" icon={<GraduationCap size={18} />}>
        <EntryList empty={profile.education.length === 0}>
          {profile.education.map((edu, i) => (
            <div key={i}>
              <p className="font-medium">{edu.degree || "Degree not specified"}</p>
              <p className="text-sm text-slate-500">
                {[edu.institution, edu.graduationYear].filter(Boolean).join(" · ")}
              </p>
            </div>
          ))}
        </EntryList>
      </Card>

      <Card title="Experience" icon={<BriefcaseBusiness size={18} />}>
        <EntryList empty={profile.experience.length === 0}>
          {profile.experience.map((job, i) => (
            <div key={i}>
              <p className="font-medium">{job.jobTitle || "Role not specified"}</p>
              <p className="text-sm text-slate-500">
                {[job.organization, job.duration].filter(Boolean).join(" · ")}
              </p>
              {job.description && <p className="mt-1 text-sm text-slate-600">{job.description}</p>}
            </div>
          ))}
        </EntryList>
      </Card>

      <Card title="Projects" icon={<FolderGit2 size={18} />}>
        <EntryList empty={profile.projects.length === 0}>
          {profile.projects.map((project, i) => (
            <div key={i}>
              <p className="font-medium">{project.name || "Untitled project"}</p>
              {project.description && <p className="mt-1 text-sm text-slate-600">{project.description}</p>}
              {project.technologies.length > 0 && (
                <div className="mt-2">
                  <Tags items={project.technologies} />
                </div>
              )}
            </div>
          ))}
        </EntryList>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Certifications" icon={<Award size={18} />}>
          <Tags items={profile.certifications} />
        </Card>
        <Card title="Interests" icon={<Sparkles size={18} />}>
          <Tags items={profile.interests} />
        </Card>
      </div>
    </div>
  );
}

function EntryList({ empty, children }: { empty: boolean; children: ReactNode }) {
  if (empty) return <p className="text-sm text-slate-400">Not found in CV.</p>;
  return <div className="space-y-4">{children}</div>;
}
