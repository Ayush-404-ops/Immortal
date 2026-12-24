import { siteConfig } from "../data/site";

export interface RouteMeta {
  title: string;
  description: string;
  canonical: string;
  ogType: "website";
  jsonLd: Record<string, unknown>[];
}

export function getHomeMeta(): RouteMeta {
  const sameAs = [siteConfig.githubUrl];
  if (siteConfig.linkedinUrl) sameAs.push(siteConfig.linkedinUrl);

  const person: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.siteUrl}/#person`,
    name: siteConfig.name,
    jobTitle: siteConfig.jobTitle,
    url: siteConfig.siteUrl,
    sameAs,
    knowsAbout: siteConfig.knowsAbout,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: siteConfig.alumniOf,
    },
  };

  return {
    title: `${siteConfig.name} — ${siteConfig.jobTitle}`,
    description: `${siteConfig.name} — ${siteConfig.thesis}`,
    canonical: `${siteConfig.siteUrl}/`,
    ogType: "website",
    jsonLd: [person],
  };
}
