import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { AntiGravityReveal, LUXE_EASE } from './AntiGravityPrimitives';

export const BrandStatement: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const cardY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  const cities = ['PARIS', 'MILAN', 'NEW YORK', 'LONDON'];

  return (
    <section
      ref={sectionRef}
      className="py-20 md:py-28 bg-transparent relative overflow-hidden border-y border-[#F1D6E2]/50"
    >
      {/* Background Soft Luminous Aura */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[340px] bg-gradient-to-r from-[#FDE7F1]/80 via-[#F8C9DC]/45 to-[#FFF0F6]/80 rounded-full blur-3xl opacity-80 pointer-events-none animate-aura-breathe" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          style={shouldReduceMotion ? undefined : { y: cardY }}
          className="glass-antigravity glow-border-luxe rounded-[32px] px-6 sm:px-12 py-12 sm:py-16 text-center"
        >
          <AntiGravityReveal>
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#FFF0F6] border border-[#F8C9DC] text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#E94F91] mb-5">
              ABOUT FLORA LUXE
            </span>
          </AntiGravityReveal>

          {/* Heading: Beauty Lives In The Details */}
          <AntiGravityReveal delay={0.08} className="relative inline-block mb-8">
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-[#241B20] tracking-[-0.03em] leading-[1.05] uppercase">
              Beauty Lives{' '}
              <span className="font-serif font-normal italic lowercase text-luxe-gradient tracking-normal">
                in the details.
              </span>
            </h2>

            {/* Thin luminous rose-pink underline animation */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.75, ease: LUXE_EASE }}
              className="w-36 sm:w-52 h-[3px] bg-gradient-to-r from-[#F8C9DC] via-[#E94F91] to-[#F8C9DC] mx-auto mt-4 origin-center rounded-full shadow-[0_0_14px_rgba(233,79,145,0.5)]"
            />
          </AntiGravityReveal>

          <AntiGravityReveal delay={0.14}>
            <p className="text-lg sm:text-xl md:text-2xl text-[#806F77] font-medium leading-[1.65] max-w-3xl mx-auto">
              FLORA LUXE brings together modern femininity, timeless elegance and carefully curated pieces created to complement your individuality.
            </p>
          </AntiGravityReveal>

          {/* Floating city atelier markers */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            {cities.map((city, idx) => (
              <motion.span
                key={city}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.18 + idx * 0.06, duration: 0.5, ease: LUXE_EASE }}
                className="px-4 py-1.5 rounded-xl bg-white/80 border border-[#F1D6E2] text-[11px] font-bold tracking-[0.18em] uppercase text-[#806F77] shadow-sm hover:text-[#E94F91] hover:border-[#E94F91]/50 transition-colors"
              >
                {city}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
