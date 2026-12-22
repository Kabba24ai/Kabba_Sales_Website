import { Link } from 'react-router-dom';
import RouteLink from './RouteLink';

interface FooterProps {
  onViewOurStory?: () => void;
  onViewContact?: () => void;
  onViewProduct?: () => void;
  onViewPricing?: () => void;
  onViewConsultation?: () => void;
  onViewPrivacyPolicy?: () => void;
  onViewTermsOfService?: () => void;
  onViewRefundPolicy?: () => void;
  onViewAcceptableUsePolicy?: () => void;
}

export default function Footer({ onViewOurStory, onViewContact, onViewProduct, onViewPricing, onViewConsultation, onViewPrivacyPolicy, onViewTermsOfService, onViewRefundPolicy, onViewAcceptableUsePolicy }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <img
              src="/footer_logo.png"
              alt="KABBA.ai"
              className="h-20 w-auto mb-4"
            />
            <p className="text-slate-400">
              Rental software built by real rental operators.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Features</h4>
            <ul className="space-y-2 text-slate-400">
              {onViewProduct ? (
                <li><RouteLink href="/?scroll=product" onNavigate={onViewProduct} className="hover:text-white transition text-left">Product</RouteLink></li>
              ) : (
                <li><a href="#product" className="hover:text-white transition">Product</a></li>
              )}
              {onViewPricing ? (
                <li><RouteLink href="/pricing" onNavigate={onViewPricing} className="hover:text-white transition text-left">Pricing</RouteLink></li>
              ) : (
                <li><a href="#pricing" className="hover:text-white transition">Pricing</a></li>
              )}
              {onViewConsultation ? (
                <li><RouteLink href="/?scroll=consultation" onNavigate={onViewConsultation} className="hover:text-white transition text-left">Consultation</RouteLink></li>
              ) : (
                <li><a href="#consultation" className="hover:text-white transition">Consultation</a></li>
              )}
              <li><Link to="/implementation-services" className="hover:text-white transition">Implementation Services</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-slate-400">
              {onViewOurStory ? (
                <li><RouteLink href="/our-story" onNavigate={onViewOurStory} className="hover:text-white transition text-left">Our Story</RouteLink></li>
              ) : (
                <li><a href="#" className="hover:text-white transition">Our Story</a></li>
              )}
              {onViewContact ? (
                <li><RouteLink href="/contact" onNavigate={onViewContact} className="hover:text-white transition text-left">Contact</RouteLink></li>
              ) : (
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              )}
              <li><Link to="/support" className="hover:text-white transition">Get Support</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-slate-400">
              {onViewPrivacyPolicy ? (
                <li><RouteLink href="/privacy-policy" onNavigate={onViewPrivacyPolicy} className="hover:text-white transition text-left">Privacy Policy</RouteLink></li>
              ) : (
                <li><a href="#privacy" className="hover:text-white transition">Privacy Policy</a></li>
              )}
              {onViewTermsOfService ? (
                <li><RouteLink href="/terms-of-service" onNavigate={onViewTermsOfService} className="hover:text-white transition text-left">Terms of Service</RouteLink></li>
              ) : (
                <li><a href="#terms" className="hover:text-white transition">Terms of Service</a></li>
              )}
              {onViewRefundPolicy ? (
                <li><RouteLink href="/refund-cancellation" onNavigate={onViewRefundPolicy} className="hover:text-white transition text-left">Refund & Cancellation Policy</RouteLink></li>
              ) : (
                <li><a href="#refund" className="hover:text-white transition">Refund & Cancellation Policy</a></li>
              )}
              {onViewAcceptableUsePolicy ? (
                <li><RouteLink href="/acceptable-use-policy" onNavigate={onViewAcceptableUsePolicy} className="hover:text-white transition text-left">Acceptable Use Policy</RouteLink></li>
              ) : (
                <li><a href="#acceptable-use" className="hover:text-white transition">Acceptable Use Policy</a></li>
              )}
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-8 text-center text-slate-400">
          <p>&copy; 2024 KABBA.ai. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
