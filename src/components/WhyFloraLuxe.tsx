import React from 'react';
import { Sparkles, Diamond, Crown, HeartHandshake } from 'lucide-react';
import { AntiGravityReveal, AntiGravityTiltCard } from './AntiGravityPrimitives';

export const WhyFloraLuxe: React.FC = () => {
  const features = [
    {
      number: '01',
      icon: Sparkles,
      title: 'CURATED WITH CARE',
      description: 'Thoughtfully selected pieces for your personal style.',
    },
    {
      number: '02',
      icon: Diamond,
      title: 'TIMELESS ELEGANCE',
      description: 'Designed around beauty that never goes out of style.',
    },
    {
      number: '03',
      icon: Crown,
      title: 'PREMIUM EXPERIENCE',
      description: 'Every interaction should feel as beautiful as the products.',
    },
    {
      number: '04',
      icon: HeartHandshake,
      title: 'MADE FOR YOU',
      description: 'Pieces created to complement your individuality.',
    },
  ];

  return (
    <section className="py-24 bg-transparent relative border-t border-[#F1D6E2]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <AntiGravityReveal className="text-center max-w-xl mx-auto mb-16">
          <span className="inline-block px-4 py-1 rounded-full bg-[#FFF0F6] border border-[#F8C9DC] text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#E94F91] mb-3">
            THE MAISON DIFFERENCE
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#241B20] tracking-[-0.03em] uppercase">
            WHY FLORA LUXE
          </h2>
          <div className="w-20 h-[3px] bg-gradient-to-r from-[#F8C9DC] via-[#E94F91] to-[#F8C9DC] mx-auto mt-4 rounded-full shadow-[0_0_12px_rgba(233,79,145,0.45)]" />
        </AntiGravityReveal>

        {/* 4 3D Anti-Gravity Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <AntiGravityReveal key={feat.number} delay={idx * 0.08}>
                <AntiGravityTiltCard
                  maxTilt={6.5}
                  className="group relative h-full rounded-[28px] glass-antigravity glow-border-luxe p-8 text-left flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-8">
                      <span className="text-sm font-black tracking-widest text-[#E94F91] font-mono">
                        {feat.number}
                      </span>
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFF0F6] to-[#FDE7F1] border border-[#F8C9DC] flex items-center justify-center shadow-[0_6px_18px_rgba(233,79,145,0.2)] transition-transform duration-300 group-hover:scale-110 animate-levitate-gentle">
                        <Icon className="w-6 h-6 text-[#E94F91]" strokeWidth={1.8} />
                      </div>
                    </div>

                    <h3 className="text-base font-black tracking-[0.14em] uppercase text-[#241B20] mb-3 group-hover:text-[#E94F91] transition-colors">
                      {feat.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#806F77] font-medium leading-[1.6]">
                      {feat.description}
                    </p>
                  </div>
                </AntiGravityTiltCard>
              </AntiGravityReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
