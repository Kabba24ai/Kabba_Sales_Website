import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTrialCopy } from '../lib/useTrialCopy';
import RouteLink from './RouteLink';

interface NavbarProps {
  onStartTrial: () => void;
  onViewPricing: () => void;
  onViewOurStory?: () => void;
  onViewContact?: () => void;
  onBackToHome?: () => void;
  onViewProduct?: () => void;
  onViewConsultation?: () => void;
}

export default function Navbar({ onStartTrial, onViewPricing, onViewOurStory, onViewContact, onBackToHome, onViewProduct, onViewConsultation }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const trial = useTrialCopy();

  return (
    <nav className="fixed top-0 w-full bg-black/95 backdrop-blur-sm shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <RouteLink href="/" onNavigate={onBackToHome} className="flex items-center" aria-label="KABBA home">
            <img
              src="/kabba_logo_-_text_only.png"
              alt="KABBA.ai"
              className="h-8 w-auto"
            />
          </RouteLink>

          <div className="hidden lg:flex items-center space-x-6 xl:space-x-8">
            {onViewProduct ? (
              <RouteLink href="/?scroll=product" onNavigate={onViewProduct} className="text-slate-200 hover:text-[#02ffff] transition">Product</RouteLink>
            ) : (
              <a href="#product" className="text-slate-200 hover:text-[#02ffff] transition">Product</a>
            )}
            <RouteLink href="/pricing" onNavigate={onViewPricing} className="text-slate-200 hover:text-[#02ffff] transition">Pricing</RouteLink>
            <Link to="/implementation-services" className="text-slate-200 hover:text-[#02ffff] transition whitespace-nowrap">Implementation Services</Link>
            {onViewOurStory && (
              <RouteLink href="/our-story" onNavigate={onViewOurStory} className="text-slate-200 hover:text-[#02ffff] transition">Our Story</RouteLink>
            )}
            {onViewConsultation ? (
              <RouteLink href="/?scroll=consultation" onNavigate={onViewConsultation} className="text-slate-200 hover:text-[#02ffff] transition">Consultation</RouteLink>
            ) : (
              <a href="#consultation" className="text-slate-200 hover:text-[#02ffff] transition">Consultation</a>
            )}
            {onViewContact && (
              <RouteLink href="/contact" onNavigate={onViewContact} className="text-slate-200 hover:text-[#02ffff] transition">Contact</RouteLink>
            )}
            <RouteLink href="/start-trial" onNavigate={onStartTrial} className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-lg font-semibold transition">
              {trial.startTrialShort}
            </RouteLink>
          </div>

          <div className="lg:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-200" aria-label={isOpen ? 'Close menu' : 'Open menu'} aria-expanded={isOpen}>
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="lg:hidden pb-4">
            {onViewProduct ? (
              <RouteLink href="/?scroll=product" onNavigate={() => { onViewProduct(); setIsOpen(false); }} className="block py-2 text-slate-200 hover:text-[#02ffff] text-left w-full">Product</RouteLink>
            ) : (
              <a href="#product" className="block py-2 text-slate-200 hover:text-[#02ffff]">Product</a>
            )}
            <RouteLink href="/pricing" onNavigate={() => { onViewPricing(); setIsOpen(false); }} className="block py-2 text-slate-200 hover:text-[#02ffff] text-left w-full">Pricing</RouteLink>
            <Link to="/implementation-services" onClick={() => setIsOpen(false)} className="block py-2 text-slate-200 hover:text-[#02ffff]">Implementation Services</Link>
            {onViewOurStory && (
              <RouteLink href="/our-story" onNavigate={() => { onViewOurStory(); setIsOpen(false); }} className="block py-2 text-slate-200 hover:text-[#02ffff] text-left w-full">Our Story</RouteLink>
            )}
            {onViewConsultation ? (
              <RouteLink href="/?scroll=consultation" onNavigate={() => { onViewConsultation(); setIsOpen(false); }} className="block py-2 text-slate-200 hover:text-[#02ffff] text-left w-full">Consultation</RouteLink>
            ) : (
              <a href="#consultation" className="block py-2 text-slate-200 hover:text-[#02ffff]">Consultation</a>
            )}
            {onViewContact && (
              <RouteLink href="/contact" onNavigate={() => { onViewContact(); setIsOpen(false); }} className="block py-2 text-slate-200 hover:text-[#02ffff] text-left w-full">Contact</RouteLink>
            )}
            <RouteLink href="/start-trial" onNavigate={onStartTrial} className="block text-center w-full mt-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-lg font-semibold">
              {trial.startTrialShort}
            </RouteLink>
          </div>
        )}
      </div>
    </nav>
  );
}
