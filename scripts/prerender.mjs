// Last step of `npm run build`: write a static HTML page for every public
// route, so a crawler that does not run JavaScript (OAI-SearchBot,
// ChatGPT-User, Bingbot) reads the same content and metadata a visitor sees.
//
//   vite build                                         → dist/ (browser app; index.html is the template)
//   vite build --ssr src/entry-server.tsx --outDir dist-ssr → the same React routes, for Node
//   node scripts/prerender.mjs                          → dist/index.html, dist/pricing.html, …,
//                                                         dist/app-shell.html, dist/sitemap.xml
//
// The browser still renders every page itself (createRoot replaces the static
// markup), so nothing here changes what a visitor can do. Routes, titles,
// descriptions and robots rules come from src/lib/site-meta.ts, the same table
// the browser uses. public/.htaccess serves /pricing from pricing.html and
// every other path from app-shell.html.
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const ssr = await import(pathToFileURL(join(root, "dist-ssr", "entry-server.js")).href);

const template = await readFile(join(dist, "index.html"), "utf8");
for (const marker of ['<div id="root"></div>', "<title>", '<meta name="description"', "</head>"]) {
  if (!template.includes(marker)) throw new Error(`dist/index.html has no ${marker}: cannot prerender`);
}

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// JSON inside <script>: no "</script>" or "<!--" can break out.
const scriptJson = (data) =>
  JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

// Function replacers only: page text such as "$997" must never be read as a
// replacement pattern.
function page({ title, description, headTags, body }) {
  return template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace("</head>", () => `${headTags.map((t) => `    ${t}\n`).join("")}  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}

// 1. The app shell for every path that has no static page (private links,
//    checkout steps, unknown URLs). Written before index.html is replaced.
await writeFile(
  join(dist, "app-shell.html"),
  page({
    title: "KABBA | Rental Software Built by Real Rental Shop Operators",
    description: "KABBA is modern rental software built and used by real rental shop owners.",
    headTags: [`<meta name="robots" content="noindex" />`],
    body: "",
  }),
);

// 2. One static page per public route.
const written = [];
for (const route of ssr.ROUTES.filter((r) => r.prerender)) {
  if (!route.indexable) throw new Error(`${route.path} is private and must not be prerendered`);
  const url = ssr.canonicalUrl(route.path);
  const headTags = [
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="website" />`,
  ];
  const jsonLd = ssr.routeJsonLd(route.path);
  if (jsonLd) {
    headTags.push(`<script type="application/ld+json" data-route="${escapeHtml(route.path)}">${scriptJson(jsonLd)}</script>`);
  }
  const body = ssr.render(route.path);
  if (body.length < 1000) throw new Error(`${route.path} rendered only ${body.length} characters`);
  const file = route.path === "/" ? "index.html" : `${route.path.slice(1)}.html`;
  if (file.includes("/")) throw new Error(`${route.path}: nested prerender paths are not served by .htaccess`);
  await writeFile(join(dist, file), page({ title: route.title, description: route.description, headTags, body }));
  written.push({ file, url });
}

// 3. sitemap.xml: exactly the public, indexable pages.
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...ssr.ROUTES.filter((r) => r.indexable).map((r) => `  <url><loc>${escapeHtml(ssr.canonicalUrl(r.path))}</loc></url>`),
  "</urlset>",
  "",
].join("\n");
await writeFile(join(dist, "sitemap.xml"), sitemap);

for (const w of written) console.log(`prerendered ${w.file.padEnd(28)} ${w.url}`);
console.log(`wrote app-shell.html and sitemap.xml (${ssr.ROUTES.filter((r) => r.indexable).length} URLs)`);
