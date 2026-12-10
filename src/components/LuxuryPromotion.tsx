import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import pinterestImg from '../assets/images/your_style_moment_pinterest.jpg';
import { AntiGravityReveal, AntiGravityTiltCard, MagneticWrapper } from './AntiGravityPrimitives';

export const LuxuryPromotion: React.FC = () => {
  const { setActiveTab } = useShop();

  const handleShopCollection = () => {
    setActiveTab('shop');
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="py-24 bg-transparent relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <AntiGravityReveal>
          <div className="relative rounded-[32px] overflow-hidden glass-antigravity glow-border-luxe pink-glow p-8 sm:p-12 md:p-16 lg:p-20">
            {/* Ambient Luminous Aura */}
            <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#FDE7F1]/80 blur-3xl pointer-events-none animate-aura-breathe" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#E94F91]/15 blur-3xl pointer-events-none animate-orb-drift" />

            {/* Subtle floating petals */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className="absolute text-[#E94F91]/25 text-base animate-float-petal select-none"
                  style={{
                    top: `${20 + i * 16}%`,
                    left: `${15 + (i * 20) % 70}%`,
                    animationDelay: `${i * 1.5}s`,
                  }}
                >
                  ❀
                </span>
              ))}
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Column: Typography */}
              <div className="lg:col-span-7 text-left">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-2xl bg-white/90 border border-[#F1D6E2] mb-6 shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-[#E94F91] animate-pulse" />
                  <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#E94F91]">
                    SEASONAL CAMPAIGN
                  </span>
                </div>

                {/* Headline */}
                <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-[#241B20] tracking-[-0.04em] leading-[0.94] uppercase">
                  YOUR STYLE.<br />
                  <span className="text-luxe-gradient">YOUR MOMENT.</span>
                </h2>

                {/* Description */}
                <p className="mt-6 text-base sm:text-lg md:text-xl text-[#806F77] font-medium leading-[1.6] max-w-lg">
                  Because the smallest details can create the most unforgettable look.
                </p>

                {/* Magnetic Button: SHOP THE COLLECTION */}
                <div className="mt-10">
                  <MagneticWrapper strength={0.22}>
                    <button
                      onClick={handleShopCollection}
                      className="group relative inline-flex items-center justify-center px-8 py-4 rounded-2xl text-xs font-bold tracking-[0.18em] uppercase text-white bg-gradient-to-r from-[#E94F91] to-[#C93673] shadow-[0_10px_30px_rgba(233,79,145,0.42)] hover:shadow-[0_14px_38px_rgba(233,79,145,0.58)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 overflow-hidden"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-[-18deg] animate-button-shine pointer-events-none"
                      />
                      <span className="relative z-10 flex items-center gap-2">
                        SHOP THE COLLECTION
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </button>
                  </MagneticWrapper>
                </div>
              </div>

              {/* Right Column: 3D Floating Campaign Portrait */}
              <div className="lg:col-span-5">
                <AntiGravityTiltCard
                  maxTilt={6.5}
                  className="rounded-[28px] glow-border-luxe pink-glow-lg max-w-sm mx-auto"
                >
                  <div className="relative aspect-[3/4] sm:aspect-[4/5] rounded-[28px] overflow-hidden border-2 border-white/80 group">
                    <img
                      src={pinterestImg}
                      alt="FLORA LUXE — Your Style. Your Moment."
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute bottom-5 left-5 right-5 glass-antigravity rounded-2xl px-4 py-3 text-[#241B20] pointer-events-none">
                      <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#E94F91] block mb-0.5">
                        FLORA LUXE SIGNATURE
                      </span>
                      <span className="text-sm font-serif italic text-[#241B20]">
                        &ldquo;Elegance in every glance.&rdquo;
                      </span>
                    </div>
                  </div>
                </AntiGravityTiltCard>
              </div>
            </div>
          </div>
        </AntiGravityReveal>
      </div>
    </section>
  );
};
