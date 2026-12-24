import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const serverEntryPath = path.join(distDir, "server", "entry-server.js");
const templatePath = path.join(distDir, "index.html");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function readSlugsFromFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  return [...raw.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
}

function buildHeadTags(meta, ogImageUrl) {
  const jsonLdScripts = meta.jsonLd
    .map(
      (schema) =>
        `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
    )
    .join("\n    ");

  return [
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:type" content="${escapeHtml(meta.ogType)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`,
    jsonLdScripts,
  ].join("\n    ");
}

function generateOgSvg(title, subtitle, routeLabel) {
  const safeTitle = escapeHtml(title.slice(0, 72));
  const safeSub = escapeHtml(subtitle.slice(0, 130));
  const safeRoute = escapeHtml(routeLabel);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
  <rect width="1200" height="630" fill="#050505"/>
  <rect x="36" y="36" width="1128" height="558" stroke="#EDEDED" stroke-opacity="0.14" stroke-width="1.5"/>
  <rect x="72" y="80" width="14" height="14" fill="#FF7A29"/>
  <text x="102" y="93" fill="#9A9A9A" font-family="monospace" font-size="20" letter-spacing="2">${safeRoute}</text>
  <text x="72" y="275" fill="#EDEDED" font-family="sans-serif" font-size="52" font-weight="600">${safeTitle}</text>
  <text x="72" y="345" fill="#9A9A9A" font-family="sans-serif" font-size="26">${safeSub}</text>
  <line x1="72" y1="490" x2="1128" y2="490" stroke="#EDEDED" stroke-opacity="0.12" stroke-width="1"/>
  <text x="72" y="538" fill="#FF7A29" font-family="monospace" font-size="22">AYUSH PATEL · SYSTEMS &amp; FULL-STACK</text>
</svg>`;
}

async function main() {
  const template = fs.readFileSync(templatePath, "utf8");
  const { render } = await import(pathToFileURL(serverEntryPath).href);

  const projectSlugs = readSlugsFromFile(
    path.join(rootDir, "src", "data", "projects.ts")
  );
  const noteSlugs = readSlugsFromFile(
    path.join(rootDir, "src", "data", "notes.ts")
  );

  const routes = [
    "/",
    "/info",
    "/notes",
    "/resume",
    ...projectSlugs.map((s) => `/work/${s}`),
    ...noteSlugs.map((s) => `/notes/${s}`),
  ];

  const ogDir = path.join(distDir, "og");
  fs.mkdirSync(ogDir, { recursive: true });

  const siteUrl = "https://immortal-portfolio.vercel.app";

  for (const route of routes) {
    const { html, meta } = render(route);
    const ogSlug =
      route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
    const ogFilename = `${ogSlug}.svg`;
    fs.writeFileSync(
      path.join(ogDir, ogFilename),
      generateOgSvg(meta.title, meta.description, route),
      "utf8"
    );

    const headTags = buildHeadTags(meta, `${siteUrl}/og/${ogFilename}`);
    let pageHtml = template
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
      .replace(
        /<meta name="description" content="[^"]*"\s*\/>/,
        `<meta name="description" content="${escapeHtml(meta.description)}" />`
      )
      .replace("<!--head-tags-->", headTags)
      .replace("<!--app-html-->", html);

    const outFile =
      route === "/"
        ? path.join(distDir, "index.html")
        : path.join(distDir, route.slice(1), "index.html");

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, pageHtml, "utf8");
    console.log(`Pre-rendered ${route}`);
  }

  // Generate sitemap.xml
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${siteUrl}${route === "/" ? "/" : route}</loc>
  </url>`
  )
  .join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf8");

  // Generate robots.txt (allows assets for full rendering)
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
  fs.writeFileSync(path.join(distDir, "robots.txt"), robotsTxt, "utf8");

  // Remove temporary server bundle
  fs.rmSync(path.join(distDir, "server"), { recursive: true, force: true });
  console.log(`Generated sitemap.xml, robots.txt, and ${routes.length} routes.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
