// Checks the built site (dist/) the way a crawler that does not run
// JavaScript reads it. Run after the build:
//   npm run build && npm run check:dist
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url)); // tests/build/ → repo root
const dist = join(root, "dist");
const { ROUTES, canonicalUrl } = await import(pathToFileURL(join(root, "dist-ssr", "entry-server.js")).href);

const read = (f) => readFileSync(join(dist, f), "utf8");
const fileFor = (path) => (path === "/" ? "index.html" : `${path.slice(1)}.html`);
const decode = (s) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const bodyText = (html) =>
  decode(html.slice(html.indexOf('<div id="root">')).replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
const jsonLd = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const types = (ld) => ld.flatMap((d) => (d["@graph"] || [d]).map((n) => n["@type"]));

const publicRoutes = ROUTES.filter((r) => r.indexable);
const privateRoutes = ROUTES.filter((r) => !r.indexable);

test("every public route is prerendered, and only public routes", () => {
  for (const r of publicRoutes) assert.ok(r.prerender, `${r.path} is public but not prerendered`);
  for (const r of privateRoutes) {
    assert.equal(r.prerender, false, `${r.path} is private`);
    assert.ok(!existsSync(join(dist, fileFor(r.path))), `${r.path} must not have a static page`);
  }
});

for (const r of publicRoutes) {
  test(`${r.path}: own title, description, canonical and real content`, () => {
    const html = read(fileFor(r.path));
    const url = canonicalUrl(r.path);
    assert.equal((html.match(/<title>/g) || []).length, 1);
    assert.ok(html.includes(`<title>${escapeAttr(r.title)}</title>`), "title");
    assert.ok(html.includes(`<meta name="description" content="${escapeAttr(r.description)}" />`), "description");
    assert.ok(html.includes(`<link rel="canonical" href="${url}" />`), "canonical");
    assert.ok(html.includes(`<meta property="og:url" content="${url}" />`), "og:url");
    assert.ok(!/name="robots"/.test(html), "a public page carries no robots rule");
    assert.ok(bodyText(html).length > 400, "the page has real text without JavaScript");
    assert.ok(/<script type="module" crossorigin src="\/assets\/index-[\w-]+\.js"><\/script>/.test(html), "the browser app still loads");
  });
}

// The HTML parser repairs invalid nesting by closing elements early: one
// <button> inside another once pushed most of the home page out of #root,
// where createRoot never clears it. React builds such markup in the browser
// without complaint, so it has to be caught here.
const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
const SVG = new Set("svg path circle line polyline polygon rect g ellipse defs clippath".split(" "));
const BLOCK_IN_P = new Set("address article aside blockquote details div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr main menu nav ol p pre section table ul".split(" "));
function nestingProblems(html) {
  const stack = [];
  const problems = [];
  for (const m of html.slice(html.indexOf('<div id="root">')).matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g)) {
    const [, close, raw, selfClose] = m;
    const tag = raw.toLowerCase();
    if (SVG.has(tag)) continue;
    if (close) {
      const i = stack.lastIndexOf(tag);
      if (i >= 0) stack.length = i;
      continue;
    }
    const interactive = stack.filter((t) => t === "a" || t === "button");
    if ((tag === "a" || tag === "button") && interactive.length) problems.push(`<${tag}> inside <${interactive.at(-1)}>`);
    if (BLOCK_IN_P.has(tag) && stack.includes("p")) problems.push(`<${tag}> inside <p>`);
    if (tag === "div" && stack.includes("button")) problems.push("<div> inside <button>");
    if (!VOID.has(tag) && !selfClose) stack.push(tag);
  }
  return problems;
}

test("the static HTML parses back exactly as rendered (no nesting the parser would repair)", () => {
  for (const r of publicRoutes) {
    assert.deepEqual(nestingProblems(read(fileFor(r.path))), [], r.path);
  }
});

test("page text a visitor sees is in the static HTML", () => {
  const expect = {
    "/": ["Born in Our Rental Shop", "Rental Calendar That Makes Sense", "Dispatch & Delivery Tools"],
    "/pricing": ["High-Volume Buy-Out", "Flexible / Growth-Aligned", "Enterprise / Custom", "Current pricing is shown at signup. Questions? Call or text (615) 289-6429."],
    "/contact": ["(615) 289-6429", "Get Kabba Support", "Explore Implementation Services"],
    "/implementation-services": ["Kabba Launch", "Kabba Professional", "Kabba Growth", "Go-Live Certification", "A Kabba specialist will reach out within one business day."],
    "/support": ["Get Kabba Support"],
    "/our-story": ["Built by operators. Forged by necessity."],
    "/start-trial": ["What happens after you sign up"],
    "/privacy-policy": ["Privacy Policy", "KABBA.AI Mobile App"],
    "/terms-of-service": ["Terms of Service"],
    "/refund-cancellation": ["Refund & Cancellation Policy", "The trial fee is non-refundable."],
    "/acceptable-use-policy": ["Acceptable Use Policy"],
  };
  for (const [path, phrases] of Object.entries(expect)) {
    const text = bodyText(read(fileFor(path)));
    for (const p of phrases) assert.ok(text.includes(p), `${path} shows "${p}"`);
  }
});

test("no runtime price is baked into the static pages", () => {
  // The standard plan's prices come from the published offer at runtime only.
  for (const r of publicRoutes) {
    const text = bodyText(read(fileFor(r.path)));
    assert.ok(!text.includes("Loading current pricing"), `${r.path} has no spinner text`);
    for (const live of ["$4.95", "$9.95", "$0.49", "$5.43", "$10.92"]) {
      assert.ok(!text.includes(live), `${r.path} must not contain ${live}`);
    }
  }
});

test("navigation is made of real links", () => {
  const html = read("index.html");
  for (const href of ["/pricing", "/our-story", "/contact", "/implementation-services", "/support", "/start-trial", "/privacy-policy", "/terms-of-service", "/refund-cancellation", "/acceptable-use-policy"]) {
    assert.ok(html.includes(`href="${href}"`), `home links to ${href}`);
  }
});

test("structured data: Organization, WebSite and SoftwareApplication on the home page, ContactPage on contact", () => {
  const home = jsonLd(read("index.html"));
  assert.deepEqual(types(home).sort(), ["Organization", "SoftwareApplication", "WebSite"]);
  const org = home[0]["@graph"].find((n) => n["@type"] === "Organization");
  assert.equal(org.name, "KABBA");
  assert.equal(org.url, "https://kabba.ai/");
  assert.equal(org.telephone, "+1-615-289-6429");
  assert.ok(existsSync(join(dist, new URL(org.logo.url).pathname.slice(1))), "the logo file is deployed");
  const app = home[0]["@graph"].find((n) => n["@type"] === "SoftwareApplication");
  assert.equal(app.applicationCategory, "BusinessApplication");
  assert.equal(app.offers, undefined, "no invented offers");
  assert.deepEqual(types(jsonLd(read("contact.html"))).sort(), ["ContactPage", "Organization"]);
  for (const r of publicRoutes.filter((r) => !["/", "/contact"].includes(r.path))) {
    assert.equal(jsonLd(read(fileFor(r.path))).length, 0, `${r.path} has no structured data`);
  }
});

test("the app shell for private links is noindex and empty", () => {
  const shell = read("app-shell.html");
  assert.ok(shell.includes('<meta name="robots" content="noindex" />'));
  assert.ok(shell.includes('<div id="root"></div>'));
  assert.ok(!shell.includes("canonical"));
});

test("sitemap.xml lists exactly the public pages", () => {
  const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  assert.deepEqual(locs, publicRoutes.map((r) => canonicalUrl(r.path)).sort());
});

// robots.txt as groups: consecutive User-agent lines share the rules after them.
const robotsGroups = (txt) => {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of txt.split("\n")) {
    const m = raw.replace(/#.*/, "").trim().match(/^([A-Za-z-]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === "user-agent") {
      if (!lastWasAgent) groups.push((current = { agents: [], disallow: [] }));
      current.agents.push(m[2].toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (key === "disallow" && current) current.disallow.push(m[2]);
  }
  return groups;
};
// The group a crawler obeys: the one that names it, otherwise the * group.
const groupFor = (groups, agent) =>
  groups.find((g) => g.agents.includes(agent.toLowerCase())) ?? groups.find((g) => g.agents.includes("*"));

test("robots.txt opens the public pages to search and AI search crawlers, closes the private routes, and names the sitemap", () => {
  const robots = read("robots.txt");
  const groups = robotsGroups(robots);
  for (const agent of ["*", "OAI-SearchBot", "ChatGPT-User", "Googlebot", "Bingbot"]) {
    const g = groupFor(groups, agent);
    assert.ok(g, `robots.txt has rules for ${agent}`);
    for (const r of privateRoutes) assert.ok(g.disallow.includes(r.path), `${agent}: robots.txt disallows ${r.path}`);
    for (const r of publicRoutes) {
      assert.ok(!g.disallow.some((d) => r.path === d || (r.path !== "/" && r.path.startsWith(d))), `${agent}: robots.txt leaves ${r.path} open`);
    }
    // Only app routes and the app shell are listed: robots.txt names no server paths.
    for (const d of g.disallow) {
      assert.ok(d === "/app-shell.html" || privateRoutes.some((r) => r.path === d), `${agent}: ${d} is an app route`);
    }
  }
  assert.match(robots, /^Sitemap: https:\/\/kabba\.ai\/sitemap\.xml$/m);
});

test("robots.txt closes AI training crawlers, as rentnking.com does", () => {
  const groups = robotsGroups(read("robots.txt"));
  for (const agent of ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot", "Applebot-Extended", "meta-externalagent", "Bytespider", "Amazonbot"]) {
    const g = groupFor(groups, agent);
    assert.ok(g.agents.includes(agent.toLowerCase()), `${agent} has its own group`);
    assert.deepEqual(g.disallow, ["/"], `${agent} is closed`);
  }
});

test("llms.txt links only to public pages and names no price", () => {
  const llms = read("llms.txt");
  const links = [...llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map((m) => m[1]);
  const allowed = new Set([...publicRoutes.map((r) => canonicalUrl(r.path)), "https://rentnking.com/", "https://demo-admin.kabba.ai/"]);
  assert.ok(links.length >= 10);
  for (const l of links) assert.ok(allowed.has(l), `llms.txt link ${l} is a public page`);
  assert.ok(!llms.includes("book-consultation"), "the private consultation link is not offered");
  assert.ok(!/\$\d/.test(llms), "no prices in llms.txt");
  assert.match(llms, /^# KABBA$/m);
});

test(".htaccess serves prerendered pages before the app shell", () => {
  const ht = read(".htaccess");
  assert.ok(ht.indexOf("%{REQUEST_FILENAME}.html -f") < ht.indexOf("/app-shell.html [L]"));
  // Single segment only, or /support/case and /pricing/ loop (Apache stops
  // REQUEST_FILENAME at the first missing folder).
  assert.match(ht, /RewriteRule \^\(\[a-z0-9-\]\+\)\$ \$1\.html \[L\]/);
  assert.match(ht, /AddType text\/plain \.txt/);
  assert.match(ht, /AddType application\/xml \.xml/);
  // Backup copies answer 404, before any rule that could serve them.
  const backupRule = ht.indexOf("RewriteRule \\.(backup|bak|old|orig|save|swp)(/|$) - [R=404,L]");
  assert.ok(backupRule > 0 && backupRule < ht.indexOf("RewriteRule ^index\\.html$"), "backup rule comes first");
});
