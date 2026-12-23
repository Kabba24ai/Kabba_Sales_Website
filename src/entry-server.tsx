/* eslint-disable react-refresh/only-export-components -- a build-time Node entry, never hot-reloaded */
// Build-time prerender entry (scripts/prerender.mjs; never shipped to the
// browser). Renders the same route components the browser renders, so a
// crawler that does not run JavaScript reads the page a visitor sees.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { AppRoutes } from "./App";

export { ROUTES, canonicalUrl, routeJsonLd, NOINDEX, SITE_URL } from "./lib/site-meta";

export function render(path: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={path}>
        <AppRoutes />
      </StaticRouter>
    </StrictMode>,
  );
}
