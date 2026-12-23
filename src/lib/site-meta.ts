// One table of kabba.ai routes and their metadata, shared by the browser
// (usePageMetadata in App.tsx) and the build-time prerender
// (scripts/prerender.mjs), so a page's title, description, canonical URL and
// robots rule can never differ between the static HTML a crawler reads and
// the page a visitor sees.
//
// No prices here: the standard plan's prices come from the published offer
// (api.kabba.ai) at runtime, and a price the backend did not publish is never
// shown.

export const SITE_URL = "https://kabba.ai";
export const PHONE_DISPLAY = "(615) 289-6429";
export const PHONE_INTERNATIONAL = "+1-615-289-6429";

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  /** false: private or flow page — noindex, never in the sitemap. */
  indexable: boolean;
  /** true: written to dist as static HTML at build time. */
  prerender: boolean;
}

export const ROUTES: RouteMeta[] = [
  {
    path: "/",
    title: "KABBA | Rental Software Built by Real Rental Shop Operators",
    description:
      "KABBA is modern rental software built and used by real rental shop owners. Pay only when you rent, protect your cash flow, and grow without $6,000 upfront fees.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/pricing",
    title: "Rental Software Pricing That Respects Cash Flow | KABBA",
    description:
      "Compare KABBA's pricing models for rental businesses: the Flexible plan you start online, a High-Volume Buy-Out and Enterprise options. Every option is fully featured. No contracts, cancel anytime.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/our-story",
    title: "Our Story | Built Inside a Real Rental Shop | KABBA",
    description:
      "Why KABBA was built inside a real rental business that grew from zero to a multi-million-dollar, multi-location operation in under three years, and who it is for.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/implementation-services",
    title: "Implementation Services | Kabba Launch, Professional & Growth | KABBA",
    description:
      "We build your online rental business: website, catalog, payments, SMS and email automation, team setup and Go-Live Certification. Kabba Launch $997, Kabba Professional $1,997, Kabba Growth $495/month. Request a consultation.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/contact",
    title: "Contact KABBA | Talk to Real Rental Software Operators",
    description:
      "Call or text KABBA at (615) 289-6429, open a support case for an existing account, or explore Implementation Services for a new rental business.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/support",
    title: "Get Support | KABBA",
    description:
      "Open a Kabba support case, even if you can't sign in. You get a case number and a private link to follow it.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | KABBA Rental Software",
    description: "How KABBA protects your information.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/terms-of-service",
    title: "Terms of Service | KABBA Rental Software",
    description: "Terms and conditions for using KABBA.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/refund-cancellation",
    title: "Refund & Cancellation Policy | KABBA",
    description: "KABBA refund and cancellation policy.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/acceptable-use-policy",
    title: "Acceptable Use Policy | KABBA",
    description: "Guidelines for acceptable use.",
    indexable: true,
    prerender: true,
  },
  {
    path: "/start-trial",
    title: "Start Your Trial | KABBA",
    description: "Register your rental business and start your KABBA trial.",
    indexable: true,
    prerender: true,
  },
  // Private links and checkout steps: no static copy, never indexed.
  {
    path: "/support/case",
    title: "Your Support Case | KABBA",
    description: "Follow and reply to your Kabba support case.",
    indexable: false,
    prerender: false,
  },
  {
    path: "/trial-activated",
    title: "Trial Activated | KABBA",
    description: "Your KABBA trial is active.",
    indexable: false,
    prerender: false,
  },
  {
    path: "/analyzing-availability",
    title: "Book Your Onboarding Consultation | KABBA",
    description: "Request an optional weekday setup and strategy session with the KABBA team.",
    indexable: false,
    prerender: false,
  },
  {
    path: "/book-consultation",
    title: "Book Your Onboarding Consultation | KABBA",
    description: "Request an optional weekday setup and strategy session with the KABBA team.",
    indexable: false,
    prerender: false,
  },
  {
    path: "/payment-error",
    title: "Payment Issue | KABBA",
    description: "Your KABBA trial payment did not go through.",
    indexable: false,
    prerender: false,
  },
  {
    path: "/setup-canceled",
    title: "Setup Canceled | KABBA",
    description: "Your KABBA setup was canceled.",
    indexable: false,
    prerender: false,
  },
];

export function routeMeta(path: string): RouteMeta {
  const found = ROUTES.find((r) => r.path === path);
  if (!found) throw new Error(`No metadata for route ${path}`);
  return found;
}

/** https://kabba.ai/ for the home page, https://kabba.ai/pricing for the others. */
export function canonicalUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

export const NOINDEX = "noindex, nofollow";

/* ===========================
   schema.org JSON-LD
   Built only from what the pages show: no ratings, no prices (the standard
   plan's prices are published at runtime), no invented profiles.
=========================== */

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const SOFTWARE_ID = `${SITE_URL}/#software`;

type JsonLd = Record<string, unknown>;

function organization(): JsonLd {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "KABBA",
    alternateName: ["KABBA.ai", "Kabba"],
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/footer_logo.png`, width: 683, height: 684 },
    description: "KABBA makes rental business software, built and used by real rental shop operators.",
    telephone: PHONE_INTERNATIONAL,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: PHONE_INTERNATIONAL,
        areaServed: "US",
        availableLanguage: "English",
      },
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        telephone: PHONE_INTERNATIONAL,
        url: `${SITE_URL}/support`,
        areaServed: "US",
        availableLanguage: "English",
      },
    ],
  };
}

function website(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: "KABBA",
    publisher: { "@id": ORGANIZATION_ID },
    inLanguage: "en-US",
  };
}

function software(): JsonLd {
  return {
    "@type": "SoftwareApplication",
    "@id": SOFTWARE_ID,
    name: "KABBA",
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "Equipment rental management software",
    operatingSystem: "Web",
    url: `${SITE_URL}/`,
    description:
      "Rental software for independent equipment rental businesses, built and used by real rental shop operators: online reservations and scheduling, fleet and availability tracking, a rental CRM, contracts, signatures, invoices and payments, dispatch and delivery tools, and mobile access.",
    featureList: [
      "Rental calendar and scheduling",
      "Fleet and availability tracking",
      "Rental CRM with automated follow-ups",
      "Contracts, signatures, invoices and payment handling",
      "Dispatch and delivery tools",
      "Automated reminders and follow-ups",
      "Mobile access to your rental business",
    ],
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** JSON-LD for a route, or null when the route carries none. */
export function routeJsonLd(path: string): JsonLd | null {
  if (path === "/") {
    return { "@context": "https://schema.org", "@graph": [organization(), website(), software()] };
  }
  if (path === "/contact") {
    return {
      "@context": "https://schema.org",
      "@graph": [
        organization(),
        {
          "@type": "ContactPage",
          "@id": `${canonicalUrl(path)}#webpage`,
          url: canonicalUrl(path),
          name: routeMeta(path).title,
          isPartOf: { "@id": WEBSITE_ID },
          about: { "@id": ORGANIZATION_ID },
          inLanguage: "en-US",
        },
      ],
    };
  }
  return null;
}
