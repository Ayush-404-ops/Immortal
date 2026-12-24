import { siteConfig } from "../data/site";
import { projects } from "../data/projects";
import { notes } from "../data/notes";

export interface RouteMeta {
  title: string;
  description: string;
  canonical: string;
  ogType: "website" | "profile" | "article";
  jsonLd: Record<string, unknown>[];
}

function buildPersonSchema(): Record<string, unknown> {
  const sameAs = [siteConfig.githubUrl];
  if (siteConfig.linkedinUrl) sameAs.push(siteConfig.linkedinUrl);

  return {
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
}

export function getRouteMeta(pathname: string): RouteMeta {
  const cleanPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const person = buildPersonSchema();

  if (cleanPath === "/") {
    return {
      title: `${siteConfig.name} — ${siteConfig.jobTitle}`,
      description: `${siteConfig.name} — ${siteConfig.education} ${siteConfig.thesis}`,
      canonical: `${siteConfig.siteUrl}/`,
      ogType: "website",
      jsonLd: [person],
    };
  }

  if (cleanPath === "/info") {
    return {
      title: `Info — ${siteConfig.name}`,
      description: `Engineering philosophy, tool stack, and workflow of ${siteConfig.name}, B.Tech CS student at ${siteConfig.alumniOf}.`,
      canonical: `${siteConfig.siteUrl}/info`,
      ogType: "profile",
      jsonLd: [
        person,
        {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: `${siteConfig.siteUrl}/info`,
          mainEntity: { "@id": `${siteConfig.siteUrl}/#person` },
        },
      ],
    };
  }

  if (cleanPath === "/notes") {
    return {
      title: `Technical Notes — ${siteConfig.name}`,
      description:
        "Architecture trade-offs, storage boundaries, and debugging postmortems from systems built by Ayush Patel.",
      canonical: `${siteConfig.siteUrl}/notes`,
      ogType: "website",
      jsonLd: [person],
    };
  }

  if (cleanPath === "/resume") {
    return {
      title: `Résumé — ${siteConfig.name}`,
      description: `Résumé and verified systems experience of ${siteConfig.name} (${siteConfig.alumniOf}).`,
      canonical: `${siteConfig.siteUrl}/resume`,
      ogType: "profile",
      jsonLd: [person],
    };
  }

  if (cleanPath.startsWith("/work/")) {
    const slug = cleanPath.replace("/work/", "");
    const project = projects.find((p) => p.slug === slug);
    if (project) {
      return {
        title: `${project.name} — Case Study · ${siteConfig.name}`,
        description: project.outcome,
        canonical: `${siteConfig.siteUrl}/work/${project.slug}`,
        ogType: "article",
        jsonLd: [
          person,
          {
            "@context": "https://schema.org",
            "@type": project.links?.repo ? "SoftwareSourceCode" : "CreativeWork",
            name: project.name,
            description: project.outcome,
            url: `${siteConfig.siteUrl}/work/${project.slug}`,
            ...(project.links?.repo ? { codeRepository: project.links.repo } : {}),
            programmingLanguage: project.stack,
            datePublished: project.year,
            author: { "@id": `${siteConfig.siteUrl}/#person` },
          },
        ],
      };
    }
  }

  if (cleanPath.startsWith("/notes/")) {
    const slug = cleanPath.replace("/notes/", "");
    const note = notes.find((n) => n.slug === slug);
    if (note) {
      return {
        title: `${note.title} — ${siteConfig.name}`,
        description: note.summary,
        canonical: `${siteConfig.siteUrl}/notes/${note.slug}`,
        ogType: "article",
        jsonLd: [
          person,
          {
            "@context": "https://schema.org",
            "@type": "TechArticle",
            headline: note.title,
            description: note.summary,
            datePublished: note.publishedAt,
            url: `${siteConfig.siteUrl}/notes/${note.slug}`,
            author: { "@id": `${siteConfig.siteUrl}/#person` },
          },
        ],
      };
    }
  }

  return {
    title: `${siteConfig.name} — Portfolio`,
    description: siteConfig.thesis,
    canonical: `${siteConfig.siteUrl}${cleanPath}`,
    ogType: "website",
    jsonLd: [person],
  };
}
