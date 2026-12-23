import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { useEffect, useState, type ComponentType } from "react";

/* ===========================
   Components
=========================== */
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import AntiDemo from "./components/AntiDemo";
import RealShop from "./components/RealShop";
import ValueProposition from "./components/ValueProposition";
import Features from "./components/Features";
import Pricing from "./components/Pricing";
import Consultation from "./components/Consultation";
import SocialProof from "./components/SocialProof";
import FinalCTA from "./components/FinalCTA";
import Footer from "./components/Footer";

import PricingPageV2 from "./components/PricingPageV2";
import OurStory from "./components/OurStory";
import ContactPage from "./components/ContactPage";
import PrivacyPolicyPage from "./components/PrivacyPolicyPage";
import TermsOfServicePage from "./components/TermsOfServicePage";
import RefundCancellationPage from "./components/RefundCancellationPage";
import AcceptableUsePolicyPage from "./components/AcceptableUsePolicyPage";

import OnboardingSignup from "./components/OnboardingSignup";
import BookConsultation from "./components/BookConsultation";
import ImplementationServicesPage from "./components/ImplementationServicesPage";
import SupportPage from "./components/SupportPage";
import SupportCasePage from "./components/SupportCasePage";
import PaymentError from "./components/PaymentError";
import TrialActivated from "./components/TrialActivated";
import SetupCanceled from "./components/SetupCanceled";

import LiveDemoModal from "./components/LiveDemoModal";

import { readStoredToken } from "./lib/commercial-api";
import { NOINDEX, canonicalUrl, routeMeta } from "./lib/site-meta";

/* ===========================
   Metadata Hook
   Every page's title, description, canonical URL and robots rule comes from
   the shared route table (src/lib/site-meta.ts), the same one the build-time
   prerender writes into each page's static HTML.
=========================== */
function setMeta(selector: string, attr: "name" | "property", key: string, content: string) {
  let meta = document.querySelector(selector);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute(attr, key);
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
}

function usePageMetadata(path: string) {
  useEffect(() => {
    const { title, description, indexable } = routeMeta(path);
    document.title = title;
    setMeta('meta[name="description"]', "name", "description", description);
    // Structured data written for another page by the prerender never stays behind.
    document
      .querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"][data-route]')
      .forEach((s) => {
        if (s.dataset.route !== path) s.remove();
      });
    if (!indexable) {
      // A private page: keep it out of search results.
      setMeta('meta[name="robots"]', "name", "robots", NOINDEX);
      document.querySelector('link[rel="canonical"]')?.remove();
      document.querySelector('meta[property="og:url"]')?.remove();
      return () => {
        document.querySelector('meta[name="robots"]')?.remove();
      };
    }
    // A public page: no robots rule left over from a private page or the app shell.
    document.querySelector('meta[name="robots"]')?.remove();
    const url = canonicalUrl(path);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[property="og:url"]', "property", "og:url", url);
    setMeta('meta[property="og:type"]', "property", "og:type", "website");
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", url);
    return () => {
      // Never leave this page's URL behind for the next page.
      document.querySelector('link[rel="canonical"]')?.remove();
      document.querySelector('meta[property="og:url"]')?.remove();
    };
  }, [path]);
}

/* ===========================
   Pages / Wrappers
=========================== */

function HomePage() {
  usePageMetadata("/");

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const scrollTarget = searchParams.get("scroll");
    if (scrollTarget) {
      setTimeout(() => {
        document
          .getElementById(scrollTarget)
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [location, searchParams]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        onStartTrial={() => navigate("/start-trial")}
        onViewPricing={() => navigate("/pricing")}
        onViewOurStory={() => navigate("/our-story")}
        onViewContact={() => navigate("/contact")}
        onBackToHome={() => navigate("/")}
      />
      <Hero onStartTrial={() => navigate("/start-trial")} />
      <AntiDemo />
      <RealShop />
      <ValueProposition />
      <Features />
      <Pricing
        onStartTrial={() => navigate("/start-trial")}
        onViewDetailedPricing={() => navigate("/pricing?scroll=comparison")}
      />
      <Consultation onStartTrial={() => navigate("/start-trial")} />
      <SocialProof />
      <FinalCTA onStartTrial={() => navigate("/start-trial")} />
      <Footer
        onViewOurStory={() => navigate("/our-story")}
        onViewContact={() => navigate("/contact")}
        onViewProduct={() => navigate("/?scroll=product")}
        onViewPricing={() => navigate("/pricing")}
        onViewConsultation={() => navigate("/?scroll=consultation")}
        onViewPrivacyPolicy={() => navigate("/privacy-policy")}
        onViewTermsOfService={() => navigate("/terms-of-service")}
        onViewRefundPolicy={() => navigate("/refund-cancellation")}
        onViewAcceptableUsePolicy={() => navigate("/acceptable-use-policy")}
      />
    </div>
  );
}

function PricingPageWrapper({
  onOpenLiveDemo,
}: {
  onOpenLiveDemo: () => void;
}) {
  usePageMetadata("/pricing");

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  return (
    <PricingPageV2
      scrollToComparison={searchParams.get("scroll") === "comparison"}
      onBack={() => navigate("/")}
      onStartTrial={() => navigate("/start-trial")}
      onViewOurStory={() => navigate("/our-story")}
      onViewContact={() => navigate("/contact")}
      onViewProduct={() => navigate("/?scroll=product")}
      onViewConsultation={() => navigate("/?scroll=consultation")}
      onViewLiveDemo={onOpenLiveDemo}
    />
  );
}

/* ---------- Legal / Content Wrappers ---------- */

interface ContentPageProps {
  onBack: () => void;
  onStartTrial: () => void;
  onViewPricing: () => void;
  onViewOurStory: () => void;
  onViewContact: () => void;
  onViewProduct: () => void;
  onViewConsultation: () => void;
  onViewPrivacyPolicy?: () => void;
  onViewTermsOfService?: () => void;
  onViewRefundPolicy?: () => void;
  onViewAcceptableUsePolicy?: () => void;
}

function simpleWrapper(Component: ComponentType<ContentPageProps>, path: string) {
  return function Wrapper() {
    usePageMetadata(path);
    const navigate = useNavigate();
    return (
      <Component
        onBack={() => navigate("/")}
        onStartTrial={() => navigate("/start-trial")}
        onViewPricing={() => navigate("/pricing")}
        onViewOurStory={() => navigate("/our-story")}
        onViewContact={() => navigate("/contact")}
        onViewProduct={() => navigate("/?scroll=product")}
        onViewConsultation={() => navigate("/?scroll=consultation")}
        onViewPrivacyPolicy={() => navigate("/privacy-policy")}
        onViewTermsOfService={() => navigate("/terms-of-service")}
        onViewRefundPolicy={() => navigate("/refund-cancellation")}
        onViewAcceptableUsePolicy={() => navigate("/acceptable-use-policy")}
      />
    );
  };
}

const OurStoryWrapper = simpleWrapper(OurStory, "/our-story");

const ContactPageWrapper = simpleWrapper(ContactPage, "/contact");

const PrivacyPolicyPageWrapper = simpleWrapper(PrivacyPolicyPage, "/privacy-policy");

const TermsOfServicePageWrapper = simpleWrapper(TermsOfServicePage, "/terms-of-service");

const RefundCancellationPageWrapper = simpleWrapper(RefundCancellationPage, "/refund-cancellation");

function ImplementationServicesWrapper() {
  usePageMetadata("/implementation-services");
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <ImplementationServicesPage
      onBack={() => navigate("/")}
      onStartTrial={() => navigate("/start-trial")}
      onViewPricing={() => navigate("/pricing")}
      onViewOurStory={() => navigate("/our-story")}
      onViewContact={() => navigate("/contact")}
      onViewProduct={() => navigate("/?scroll=product")}
      onViewConsultation={() => navigate("/?scroll=consultation")}
      onViewPrivacyPolicy={() => navigate("/privacy-policy")}
      onViewTermsOfService={() => navigate("/terms-of-service")}
      onViewRefundPolicy={() => navigate("/refund-cancellation")}
      onViewAcceptableUsePolicy={() => navigate("/acceptable-use-policy")}
    />
  );
}

/* ---------- Customer support (Kabba #276) ----------
   /support opens a case in Kabba Commercial Administration (no login needed);
   /support/case?t=… is the private, expiring link Kabba emails to the address
   on a case. There is no lookup of cases by number or email.
*/

function SupportPageWrapper() {
  usePageMetadata("/support");
  const navigate = useNavigate();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <SupportPage
      onBack={() => navigate("/")}
      onStartTrial={() => navigate("/start-trial")}
      onViewPricing={() => navigate("/pricing")}
      onViewOurStory={() => navigate("/our-story")}
      onViewContact={() => navigate("/contact")}
      onViewProduct={() => navigate("/?scroll=product")}
      onViewConsultation={() => navigate("/?scroll=consultation")}
      onViewPrivacyPolicy={() => navigate("/privacy-policy")}
      onViewTermsOfService={() => navigate("/terms-of-service")}
      onViewRefundPolicy={() => navigate("/refund-cancellation")}
      onViewAcceptableUsePolicy={() => navigate("/acceptable-use-policy")}
    />
  );
}

function SupportCaseWrapper() {
  // A private page: the route table marks it noindex.
  usePageMetadata("/support/case");
  const navigate = useNavigate();

  return <SupportCasePage onNewRequest={() => navigate("/support")} onHome={() => navigate("/")} />;
}

const AcceptableUsePolicyPageWrapper = simpleWrapper(AcceptableUsePolicyPage, "/acceptable-use-policy");

/* ---------- Onboarding ----------
   Critical path: /start-trial (registration + payment) → /trial-activated.
   /analyzing-availability (optional onboarding consultation, booked with the
   checkout session in this browser) is linked from /trial-activated;
   /book-consultation?t=… is the private link in the customer's emails.
   Times and bookings live in Kabba Central (Kabba #267), never only here.
*/

function OnboardingSignupWrapper() {
  usePageMetadata("/start-trial");
  const navigate = useNavigate();

  return (
    <OnboardingSignup
      onBack={() => navigate("/")}
      onSuccess={() => navigate("/trial-activated")}
    />
  );
}

function TrialActivatedWrapper() {
  usePageMetadata("/trial-activated");
  const navigate = useNavigate();

  return (
    <TrialActivated
      onBookCall={() => navigate("/analyzing-availability")}
      onStartOver={() => navigate("/start-trial")}
    />
  );
}

function AnalyzingAvailabilityWrapper() {
  usePageMetadata("/analyzing-availability");
  const navigate = useNavigate();
  const token = readStoredToken();

  return (
    <BookConsultation
      access={token ? { via: "checkout", token } : null}
      onBack={() => navigate("/trial-activated")}
      backLabel="Back to your trial"
    />
  );
}

/** The private, expiring link from the customer's email: /book-consultation?t=… */
function BookConsultationLinkWrapper() {
  usePageMetadata("/book-consultation");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const linkToken = searchParams.get("t");
  const valid = !!linkToken && /^[A-Za-z0-9_-]{16,128}$/.test(linkToken);

  return (
    <BookConsultation
      access={valid ? { via: "link", token: linkToken as string } : null}
      onBack={() => navigate("/")}
      backLabel="KABBA home"
    />
  );
}

function PaymentErrorWrapper() {
  usePageMetadata("/payment-error");
  const navigate = useNavigate();
  return (
    <PaymentError
      onRetry={() => navigate("/start-trial")}
      onCancel={() => navigate("/setup-canceled")}
    />
  );
}

function SetupCanceledWrapper() {
  usePageMetadata("/setup-canceled");
  const navigate = useNavigate();
  return (
    <SetupCanceled
      onRestartSetup={() => navigate("/start-trial")}
      onBackToPricing={() => navigate("/pricing")}
      onContact={() => navigate("/contact")}
    />
  );
}

/* ===========================
   App
=========================== */

/**
 * The routes and the live-demo modal, without a router: the browser renders
 * them under BrowserRouter (App below), the build-time prerender under
 * StaticRouter (src/entry-server.tsx).
 */
export function AppRoutes() {
  const [isLiveDemoModalOpen, setIsLiveDemoModalOpen] = useState(false);

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route
          path="/pricing"
          element={
            <PricingPageWrapper
              onOpenLiveDemo={() => setIsLiveDemoModalOpen(true)}
            />
          }
        />

        <Route path="/our-story" element={<OurStoryWrapper />} />
        <Route
          path="/implementation-services"
          element={<ImplementationServicesWrapper />}
        />
        <Route path="/contact" element={<ContactPageWrapper />} />
        <Route path="/support" element={<SupportPageWrapper />} />
        <Route path="/support/case" element={<SupportCaseWrapper />} />

        <Route path="/privacy-policy" element={<PrivacyPolicyPageWrapper />} />
        <Route
          path="/terms-of-service"
          element={<TermsOfServicePageWrapper />}
        />
        <Route
          path="/refund-cancellation"
          element={<RefundCancellationPageWrapper />}
        />
        <Route
          path="/acceptable-use-policy"
          element={<AcceptableUsePolicyPageWrapper />}
        />

        <Route path="/start-trial" element={<OnboardingSignupWrapper />} />
        <Route path="/trial-activated" element={<TrialActivatedWrapper />} />
        <Route
          path="/analyzing-availability"
          element={<AnalyzingAvailabilityWrapper />}
        />
        <Route
          path="/book-consultation"
          element={<BookConsultationLinkWrapper />}
        />
        <Route path="/payment-error" element={<PaymentErrorWrapper />} />
        <Route path="/setup-canceled" element={<SetupCanceledWrapper />} />
      </Routes>

      <LiveDemoModal
        isOpen={isLiveDemoModalOpen}
        onClose={() => setIsLiveDemoModalOpen(false)}
        onContinue={() => {
          setIsLiveDemoModalOpen(false);
          // Rent 'n King: a working rental business that runs on KABBA (the
          // modal warns that its orders are real).
          window.open("https://rentnking.com/", "_blank");
        }}
      />
    </>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
