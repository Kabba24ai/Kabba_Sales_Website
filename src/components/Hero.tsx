import { useState } from 'react';
import { ArrowRight, Eye } from 'lucide-react';
import LiveDemoModal from './LiveDemoModal';
import { useTrialCopy } from '../lib/useTrialCopy';

interface HeroProps {
onStartTrial: () => void;
}

export default function Hero({ onStartTrial }: HeroProps) {
const [isLiveDemoModalOpen, setIsLiveDemoModalOpen] = useState(false);
const trial = useTrialCopy();

return (
<>
<LiveDemoModal
  isOpen={isLiveDemoModalOpen}
  onClose={() => setIsLiveDemoModalOpen(false)}
  onContinue={() => {
    setIsLiveDemoModalOpen(false);
    window.open('https://RentnKing.com', '_blank');
  }}
/>

<section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-white to-blue-50">
    <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 mb-6 leading-tight">
                Born in Our Rental Shop.
                <span className="block text-blue-600">Built to Grow Yours.</span>
            </h1>

            <p className="text-xl sm:text-2xl text-slate-600 mb-4 leading-relaxed">
                KABBA is the only rental software created by real rental shop owners.
            </p>
            <p className="text-lg sm:text-xl text-slate-600 mb-6">
                See everything upfront — no demos, no pressure, no hidden pricing.
                <span className="block mt-2 font-semibold text-slate-700">
                    {trial.forJust}
                </span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <button onClick={onStartTrial}
                    className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition shadow-lg hover:shadow-xl flex items-center justify-center group">
                    {trial.startTrial}
                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition" size={20} />
                </button>
                <div
                  className="group relative cursor-pointer bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-300 px-8 py-4 rounded-lg font-semibold text-lg transition flex items-center justify-center">
                  <Eye className="mr-2" size={20} />
                  See the Product Instantly

                  <div
                    className="absolute top-0 left-full bg-white border-2 border-slate-300 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition z-10 flex flex-col w-48">
                    <button onClick={() => setIsLiveDemoModalOpen(true)}
                      className="text-left px-4 py-3 rounded-t-md border-b border-slate-200 transition hover:text-[rgb(2,255,255)]"
                      >
                      Live Rental Site
                    </button>
                    <button onClick={()=> window.open('https://demo-admin.kabba.ai', '_blank')}
                      className="text-left px-4 py-3 rounded-b-md transition hover:text-[rgb(2,255,255)]"
                      >
                      Admin Demo
                    </button>
                  </div>
                </div>
            </div>

            <div className="inline-block bg-white px-6 py-3 rounded-full shadow-md border border-slate-200">
                <p className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">No contracts. No sales reps. No surprises.</span>
                    <br className="sm:hidden" />
                    <span className="hidden sm:inline"> — </span>
                    Just the software and the real-world strategies behind it.
                </p>
            </div>
        </div>

        <div className="mt-16 relative">
            {/* <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10"></div>
            */}
            <div className="rounded-xl flex items-center justify-center">
                {/* <p className="text-slate-500 text-lg">Product Screenshot Placeholder</p> */}
                <img src="./rental-equipment-software-dash-sales-trend.webp" alt="" />
            </div>
        </div>
    </div>
</section>
</>
);
}
