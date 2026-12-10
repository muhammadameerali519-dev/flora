import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ExternalLink, Instagram } from 'lucide-react';
import { SocialPost } from '../types';
import { useShop } from '../context/ShopContext';
import { FloraLogo } from './FloraLogo';
import {
  AntiGravityReveal,
  AntiGravityTiltCard,
  LUXE_EASE,
  MagneticWrapper,
} from './AntiGravityPrimitives';

const TikTokIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.33 6.33 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V9.8a8.28 8.28 0 0 0 4.77 1.48V7.83a4.85 4.85 0 0 1-1-.45z" />
  </svg>
);

export const SocialSection: React.FC = () => {
  const { socialPosts } = useShop();
  const [activeModalPost, setActiveModalPost] = useState<SocialPost | null>(null);

  const galleryPosts = socialPosts.slice(0, 9);

  return (
    <section className="py-24 bg-transparent relative border-t border-[#F1D6E2]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Heading & Subheading */}
        <AntiGravityReveal>
          <span className="inline-block px-4 py-1 rounded-full bg-[#FFF0F6] border border-[#F8C9DC] text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#E94F91] mb-3">
            JOIN OUR WORLD
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#241B20] tracking-[-0.03em] uppercase mb-3">
            FOLLOW THE FLORA LIFESTYLE
          </h2>
          <p className="text-sm sm:text-base text-[#806F77] font-medium max-w-md mx-auto mb-10">
            Discover inspiration, new arrivals and everyday elegance.
          </p>

          {/* Magnetic Social Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-14">
            <MagneticWrapper strength={0.2}>
              <a
                href="https://instagram.com/flora.luxe44"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-bold tracking-[0.16em] uppercase shadow-[0_10px_26px_rgba(233,79,145,0.4)] hover:shadow-[0_14px_34px_rgba(233,79,145,0.55)] transition-all duration-300 hover:scale-105 active:scale-95 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-[-18deg] animate-button-shine pointer-events-none"
                />
                <Instagram className="relative z-10 w-4 h-4" />
                <span className="relative z-10">FOLLOW ON INSTAGRAM</span>
                <ExternalLink className="relative z-10 w-3.5 h-3.5 text-white/80" />
              </a>
            </MagneticWrapper>

            <MagneticWrapper strength={0.2}>
              <a
                href="https://www.tiktok.com/@flora.luxe44"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl glass-dark-antigravity text-white text-xs font-bold tracking-[0.16em] uppercase shadow-lg transition-all duration-300 hover:scale-105 active:scale-95"
              >
                <TikTokIcon className="w-4 h-4 text-white" />
                <span>FOLLOW ON TIKTOK</span>
                <ExternalLink className="w-3.5 h-3.5 text-white/80" />
              </a>
            </MagneticWrapper>
          </div>
        </AntiGravityReveal>

        {/* 3x3 3D Social Gallery */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto">
          {galleryPosts.map((post, idx) => (
            <AntiGravityReveal key={post.id} delay={Math.min(idx * 0.05, 0.25)}>
              <AntiGravityTiltCard
                onClick={() => setActiveModalPost(post)}
                maxTilt={6}
                className="group relative aspect-square rounded-[22px] overflow-hidden glass-antigravity glow-border-luxe cursor-pointer"
              >
                <img
                  src={post.image}
                  alt={post.caption}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108"
                  referrerPolicy="no-referrer"
                />

                {/* Luminous Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#E94F91]/75 via-[#E94F91]/45 to-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-4 text-white backdrop-blur-[2px]">
                  <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center mb-2 transform scale-75 group-hover:scale-100 transition-transform duration-300">
                    <Instagram className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums">
                    <Heart className="w-4 h-4 fill-white text-white" />
                    <span>{post.likes}</span>
                  </div>
                  <p className="text-[11px] text-white/95 line-clamp-2 mt-2 font-medium text-center leading-snug">
                    {post.caption}
                  </p>
                </div>
              </AntiGravityTiltCard>
            </AntiGravityReveal>
          ))}
        </div>
      </div>

      {/* Spring-Animated Glass Social Post Modal */}
      <AnimatePresence>
        {activeModalPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModalPost(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#241B20]/60 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.35, ease: LUXE_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="glass-antigravity glow-border-luxe pink-glow-lg rounded-[28px] overflow-hidden max-w-md w-full relative bg-white/95"
            >
              <div className="relative aspect-square w-full bg-[#FFF0F6]">
                <img
                  src={activeModalPost.image}
                  alt={activeModalPost.caption}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <FloraLogo variant="icon-only" imageClassName="w-8 h-8 rounded-full" />
                    <div>
                      <span className="text-xs font-bold text-[#241B20] block">
                        flora.luxe44
                      </span>
                      <span className="text-[10px] text-[#806F77] font-medium">FLORA LUXE</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-[#E94F91]">
                    <Heart className="w-4 h-4 fill-[#E94F91]" />
                    <span>{activeModalPost.likes}</span>
                  </div>
                </div>
                <p className="text-xs text-[#241B20] leading-relaxed mb-6 font-medium">
                  {activeModalPost.caption}
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href="https://instagram.com/flora.luxe44"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-bold tracking-wider uppercase text-center transition-all shadow-[0_6px_18px_rgba(233,79,145,0.4)] hover:scale-[1.02]"
                  >
                    View on Instagram
                  </a>
                  <button
                    onClick={() => setActiveModalPost(null)}
                    className="px-6 py-3 rounded-2xl bg-white text-[#241B20] border border-[#F1D6E2] hover:bg-[#FFF0F6] text-xs font-bold tracking-wider uppercase transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
