export interface SiteConfig {
  name: string;
  jobTitle: string;
  siteUrl: string;
  education: string;
  alumniOf: string;
  thesis: string;
  availability: string;
  githubUrl: string;
  githubHandle: string;
  /**
   * Optional verified contact fields. When undefined, UI omits broken/placeholder
   * links rather than rendering fake contact endpoints.
   */
  email?: string;
  linkedinUrl?: string;
  hasResumePdf: boolean;
  knowsAbout: string[];
}

export const siteConfig: SiteConfig = {
  name: "Ayush Patel",
  jobTitle: "Full-Stack & Applied ML Engineer",
  siteUrl: "https://immortal-portfolio.vercel.app",
  education: "B.Tech CS, Nirma University — full-stack & applied ML.",
  alumniOf: "Nirma University",
  thesis:
    "I build the systems underneath the interface — the parts that decide, classify, and enforce.",
  availability: "Open to 2027 engineering internships & systems work",
  githubUrl: "https://github.com/Ayush-404-ops",
  githubHandle: "Ayush-404-ops",
  // Set these once confirmed:
  email: undefined,
  linkedinUrl: undefined,
  // Set true once public/resume.pdf is added:
  hasResumePdf: false,
  knowsAbout: [
    "TypeScript",
    "Python",
    "Node.js",
    "Express",
    "FastAPI",
    "React",
    "MySQL",
    "MongoDB",
    "XGBoost",
    "RBAC",
    "GitHub Actions",
  ],
};
