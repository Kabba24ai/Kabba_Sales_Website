// Browser check for the prerendered pages: the static HTML a crawler reads is
// taken over by the browser app, links navigate inside the app (no reload),
// and each page's title, canonical, robots rule and structured data follow
// the route. Nothing leaves the machine: Chrome resolves only 127.0.0.1 and
// localhost, and every Kabba API request is blocked.
//
// Serve dist/ the way kabba.ai does (Apache with public/.htaccess), e.g. a
// local httpd with AllowOverride All on dist/, then:
//   node tests/browser/prerender-navigation.check.mjs [base-url]
//
// Needs Google Chrome (CHROME=/path/to/chrome to override) and Node 22+ (global WebSocket).
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:8088";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9333 + Math.floor(Math.random() * 500);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const profile = mkdtempSync(join(tmpdir(), "kabba-prerender-check-"));
const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--no-first-run", "--no-default-browser-check",
  "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost",
  "about:blank",
], { stdio: "ignore" });

let ws;
let seq = 0;
const pending = new Map();
const listeners = [];
const exceptions = [];
function send(method, params = {}) {
  const id = ++seq;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject, method }));
}
async function evaluate(fn, ...args) {
  const expression = `(${fn.toString()})(...${JSON.stringify(args)})`;
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function navigate(path) {
  const loaded = new Promise((resolve) => listeners.push({ method: "Page.loadEventFired", resolve }));
  await send("Page.navigate", { url: BASE + path });
  await loaded;
  await sleep(800);
}
const state = () => ({
  path: location.pathname + location.search,
  title: document.title,
  canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
  robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? null,
  jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.dataset.route || "?"),
  rendered: document.getElementById("root").children.length > 0,
  marker: window.__kabbaMarker ?? null,
  h1: document.querySelector("h1")?.textContent.trim() ?? null,
  text: document.body.innerText,
});
const click = (selector) => {
  const el = document.querySelector(selector);
  if (!el) return false;
  el.click();
  return true;
};

try {
  for (let i = 0; i < 50; i++) {
    try {
      await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
      break;
    } catch {
      await sleep(200);
    }
  }
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(`${p.method}: ${msg.error.message}`)) : p.resolve(msg.result);
    } else if (msg.method === "Fetch.requestPaused") {
      send("Fetch.failRequest", { requestId: msg.params.requestId, errorReason: "BlockedByClient" });
    } else if (msg.method === "Runtime.exceptionThrown") {
      exceptions.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
    } else if (msg.method) {
      for (let i = listeners.length - 1; i >= 0; i--) {
        if (listeners[i].method === msg.method) listeners.splice(i, 1)[0].resolve(msg.params);
      }
    }
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Fetch.enable", { patterns: [{ urlPattern: "*api.kabba.ai*" }, { urlPattern: "*kabba.ai/api*" }] });
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

  // With JavaScript off (what a crawler parses), every page's content stays
  // inside #root. Content the parser pushes outside it would stay on screen
  // under the app, because createRoot clears only #root.
  const publicPaths = ["/", "/pricing", "/our-story", "/implementation-services", "/contact", "/support", "/privacy-policy", "/terms-of-service", "/refund-cancellation", "/acceptable-use-policy", "/start-trial"];
  await send("Emulation.setScriptExecutionDisabled", { value: true });
  for (const path of publicPaths) {
    await navigate(path);
    const r = await evaluate(() => ({
      outside: [...document.body.children].filter((c) => c.id !== "root" && c.tagName !== "SCRIPT").map((c) => c.tagName).length,
      text: document.getElementById("root").innerText.length,
    }));
    check(`${path} without JavaScript: all content inside #root`, r.outside === 0 && r.text > 400, `outside=${r.outside} text=${r.text}`);
  }
  await send("Emulation.setScriptExecutionDisabled", { value: false });

  // Each public page, loaded directly, is taken over by the app with its own metadata.
  const pages = {
    "/": "KABBA | Rental Software Built by Real Rental Shop Operators",
    "/pricing": "Rental Software Pricing That Respects Cash Flow | KABBA",
    "/our-story": "Our Story | Built Inside a Real Rental Shop | KABBA",
    "/implementation-services": "Implementation Services | Kabba Launch, Professional & Growth | KABBA",
    "/contact": "Contact KABBA | Talk to Real Rental Software Operators",
    "/support": "Get Support | KABBA",
    "/privacy-policy": "Privacy Policy | KABBA Rental Software",
    "/start-trial": "Start Your Trial | KABBA",
  };
  for (const [path, title] of Object.entries(pages)) {
    await navigate(path);
    const s = await evaluate(state);
    const canonical = path === "/" ? "https://kabba.ai/" : `https://kabba.ai${path}`;
    check(`${path} loads, renders and keeps its metadata`, s.rendered && s.title === title && s.canonical === canonical && s.robots === null, `${s.title} | ${s.canonical} | robots=${s.robots}`);
  }

  // /pricing without the API: neutral text, never a spinner or an invented price.
  await navigate("/pricing");
  let s = await evaluate(state);
  check("/pricing without the pricing API points to signup and sales", s.text.includes("Current pricing is shown at signup. Questions? Call or text (615) 289-6429.") && !/\$\d+\.\d\d/.test(s.text.split("High-Volume")[0]));

  // Home: structured data present; in-app navigation removes it and updates metadata without a reload.
  await navigate("/");
  await evaluate(() => { window.__kabbaMarker = "same-document"; return true; });
  s = await evaluate(state);
  check("/ carries its JSON-LD", s.jsonLd.length === 1 && s.jsonLd[0] === "/", JSON.stringify(s.jsonLd));
  check("nav Pricing is a real link", await evaluate(click, 'nav a[href="/pricing"]'));
  await sleep(600);
  s = await evaluate(state);
  check("clicking Pricing navigates inside the app", s.path === "/pricing" && s.marker === "same-document" && s.title === pages["/pricing"] && s.canonical === "https://kabba.ai/pricing", `${s.path} marker=${s.marker}`);
  check("the home page's JSON-LD is gone after leaving it", s.jsonLd.length === 0, JSON.stringify(s.jsonLd));
  // /pricing has no footer: exactly one, the app's, may exist on any page.
  check("no static copy left under the app", (await evaluate(() => document.querySelectorAll("footer").length)) === 0);
  check("nav Our Story is a real link", await evaluate(click, 'nav a[href="/our-story"]'));
  await sleep(600);
  s = await evaluate(state);
  check("clicking Our Story navigates inside the app", s.path === "/our-story" && s.marker === "same-document" && s.canonical === "https://kabba.ai/our-story", `${s.path} marker=${s.marker} canonical=${s.canonical}`);
  check("footer Privacy Policy is a real link", await evaluate(click, 'footer a[href="/privacy-policy"]'));
  await sleep(600);
  s = await evaluate(state);
  check("clicking Privacy Policy navigates inside the app", s.path === "/privacy-policy" && s.marker === "same-document" && s.canonical === "https://kabba.ai/privacy-policy", `${s.path} marker=${s.marker}`);
  check("nav logo is a real link home", await evaluate(click, 'nav a[href="/"]'));
  await sleep(600);
  s = await evaluate(state);
  check("clicking the logo goes home inside the app", s.path === "/" && s.marker === "same-document" && s.title === pages["/"], s.path);
  check("nav Start Trial is a real link", await evaluate(click, 'nav a[href="/start-trial"]'));
  await sleep(600);
  s = await evaluate(state);
  check("clicking Start Trial opens signup inside the app", s.path === "/start-trial" && s.marker === "same-document" && s.title === pages["/start-trial"], s.path);

  // Private links: app shell, noindex, no canonical, query string kept for the app.
  await navigate("/support/case?t=abcdefghijklmnop1234");
  s = await evaluate(state);
  check("/support/case is rendered by the app and stays noindex", s.rendered && s.robots === "noindex, nofollow" && s.canonical === null && s.title === "Your Support Case | KABBA", `${s.title} robots=${s.robots}`);
  await navigate("/start-trial?access=abc123def");
  s = await evaluate(state);
  check("/start-trial keeps ?access= for the app", s.path === "/start-trial?access=abc123def" && s.rendered && s.robots === null, s.path);
  await navigate("/trial-activated");
  s = await evaluate(state);
  check("/trial-activated is noindex", s.robots === "noindex, nofollow" && s.canonical === null, `robots=${s.robots}`);

  check("no uncaught exceptions", exceptions.length === 0, exceptions.slice(0, 3).join(" | "));
} catch (err) {
  check("check ran to completion", false, err.message);
} finally {
  ws?.close();
  chrome.kill();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
