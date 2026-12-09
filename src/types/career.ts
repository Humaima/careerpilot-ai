
export interface CareerProfile {
  fullName: string;
  professionalSummary: string;

  education: {
    degree: string;
    institution: string;
    graduationYear: string;
  }[];

  technicalSkills: string[];
  softSkills: string[];

  experience: {
    jobTitle: string;
    organization: string;
    duration: string;
    description: string;
  }[];

  projects: {
    name: string;
    description: string;
    technologies: string[];
  }[];

  certifications: string[];
  interests: string[];
  suggestedRoles: string[];
}

/** A career profile as stored in Firestore. */
export interface StoredCareerProfile extends CareerProfile {
  /** Name of the CV file the profile was generated from. */
  sourceFileName: string;
}
