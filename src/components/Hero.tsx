import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { ArrowRight, Volume2, VolumeX, Play, Pause, ExternalLink, Sparkles } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { FloraLogo } from './FloraLogo';
import floraReelVideo from '../assets/flora_reel_video.mp4';
import {
  AntiGravityTiltCard,
  LUXE_EASE,
  MagneticWrapper,
  useIsFinePointer,
} from './AntiGravityPrimitives';

export const Hero: React.FC = () => {
  const { setActiveTab } = useShop();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [hasError, setHasError] = useState(false);

  const isFine = useIsFinePointer();
  const shouldReduceMotion = useReducedMotion();

  const rawParallaxX = useMotionValue(0);
  const rawParallaxY = useMotionValue(0);
  const orbParallaxX = useSpring(rawParallaxX, { stiffness: 90, damping: 24 });
  const orbParallaxY = useSpring(rawParallaxY, { stiffness: 90, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isFine || shouldReduceMotion) return;
    const { innerWidth, innerHeight } = window;
    const nx = (e.clientX / innerWidth - 0.5) * 28;
    const ny = (e.clientY / innerHeight - 0.5) * 22;
    rawParallaxX.set(nx);
    rawParallaxY.set(ny);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleShopCollection = () => {
    setActiveTab('shop');
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExploreNewArrivals = () => {
    setActiveTab('new-arrivals');
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#FFF9FC] via-[#FFF4F9] to-[#FFF9FC] py-12 lg:py-20"
    >
      {/* Background atmospheric depth & mouse-responsive glowing orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          style={isFine && !shouldReduceMotion ? { x: orbParallaxX, y: orbParallaxY } : undefined}
          className="absolute -top-10 left-[4%] w-[420px] h-[420px] rounded-full bg-gradient-to-br from-[#FDE7F1]/85 via-[#F8C9DC]/45 to-transparent blur-3xl animate-aura-breathe"
        />
        <motion.div
          style={
            isFine && !shouldReduceMotion
              ? { x: orbParallaxX, y: orbParallaxY }
              : undefined
          }
          className="absolute bottom-4 right-[4%] w-[520px] h-[520px] rounded-full bg-gradient-to-tl from-[#E94F91]/18 via-[#F8C9DC]/45 to-transparent blur-3xl animate-orb-drift"
        />

        {/* Subtle luminous floating petals */}
        {[...Array(7)].map((_, i) => (
          <span
            key={i}
            className="absolute text-[#E94F91]/30 text-lg animate-float-petal select-none drop-shadow-[0_0_8px_rgba(233,79,145,0.3)]"
            style={{
              top: `${14 + i * 12}%`,
              left: `${7 + (i * 15) % 86}%`,
              animationDelay: `${i * 1.15}s`,
            }}
          >
            ❀
          </span>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Two-column layout on desktop; Mobile: Video first, text second */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Column 1: Editorial Content */}
          <div className="lg:col-span-6 order-2 lg:order-1 text-left">
            {/* Floating Glass Brand Pill */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.65, ease: LUXE_EASE }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl glass-antigravity glow-border-luxe mb-7"
            >
              <FloraLogo variant="icon-only" imageClassName="w-6 h-6 rounded-full" />
              <span className="text-[11px] font-black tracking-[0.22em] uppercase text-[#E94F91]">
                FLORA · BLOOM YOUR BEAUTY
              </span>
              <Sparkles className="w-3.5 h-3.5 text-[#E94F91] animate-pulse" />
            </motion.div>

            {/* Staggered Bold Editorial Headline */}
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: 68, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.85, ease: LUXE_EASE }}
                className="font-black text-[#241B20] tracking-[-0.04em] leading-[0.92] text-[48px] sm:text-[64px] lg:text-[76px] xl:text-[90px]"
              >
                <span className="block">Elegance,</span>
                <motion.span
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.12, ease: LUXE_EASE }}
                  className="block font-serif font-normal italic text-luxe-gradient tracking-normal drop-shadow-[0_6px_28px_rgba(233,79,145,0.22)]"
                >
                  Made Personal.
                </motion.span>
              </motion.h1>
            </div>

            {/* Subline */}
            <motion.p
              initial={{ y: 28, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.18, ease: LUXE_EASE }}
              className="mt-6 text-base sm:text-[17px] text-[#806F77] font-medium leading-[1.65] max-w-xl"
            >
              Discover beautifully curated pieces designed to bring softness, confidence and timeless elegance to every moment.
            </motion.p>

            {/* Magnetic Glowing CTAs */}
            <motion.div
              initial={{ y: 28, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.28, ease: LUXE_EASE }}
              className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
            >
              <MagneticWrapper strength={0.22}>
                <button
                  onClick={handleShopCollection}
                  className="w-full sm:w-auto group relative inline-flex items-center justify-center px-8 py-4 rounded-2xl text-xs font-bold tracking-[0.18em] uppercase text-white bg-gradient-to-r from-[#E94F91] to-[#C93673] shadow-[0_10px_32px_rgba(233,79,145,0.42)] hover:shadow-[0_14px_42px_rgba(233,79,145,0.58)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 w-1/2 h-full bg-white/30 skew-x-[-18deg] animate-button-shine pointer-events-none"
                  />
                  <span className="relative z-10 flex items-center gap-2">
                    SHOP COLLECTION
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              </MagneticWrapper>

              <MagneticWrapper strength={0.18}>
                <button
                  onClick={handleExploreNewArrivals}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-2xl text-xs font-bold tracking-[0.18em] uppercase text-[#241B20] glass-antigravity glow-border-luxe hover:text-[#E94F91] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
                >
                  EXPLORE NEW ARRIVALS
                </button>
              </MagneticWrapper>
            </motion.div>

            {/* Trust Row inside Subtle Floating Strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: LUXE_EASE }}
              className="mt-12 pt-8 border-t border-[#F1D6E2]/80 flex flex-wrap items-center gap-3 sm:gap-5 text-[11px] uppercase tracking-[0.14em] font-bold text-[#806F77]"
            >
              <span className="text-[#241B20] px-3 py-1 rounded-xl bg-white/75 border border-[#F1D6E2]/80">
                DELIVERY ACROSS PAKISTAN
              </span>
              <span className="text-[#241B20] px-3 py-1 rounded-xl bg-white/75 border border-[#F1D6E2]/80">
                PREMIUM BESPOKE PACKAGING
              </span>
              <span className="text-[#E94F91] px-3 py-1 rounded-xl bg-[#FDE7F1]/70 border border-[#F8C9DC]">
                MADE FOR YOU
              </span>
            </motion.div>
          </div>

          {/* Column 2: 3D Anti-Gravity Floating Video Showcase */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: LUXE_EASE }}
              className="relative mx-auto max-w-lg lg:max-w-none"
            >
              {/* Breathing luminous aura behind video showcase */}
              <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-tr from-[#E94F91]/30 via-[#F8C9DC]/45 to-white/30 blur-3xl pointer-events-none animate-aura-breathe" />

              {/* Floating Orbit Ring Accent */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -inset-3 rounded-[34px] border border-[#E94F91]/20 pointer-events-none animate-levitate-slow"
              />

              {/* 3D Mouse-Tracked Anti-Gravity Video Card */}
              <AntiGravityTiltCard
                maxTilt={5.5}
                className="rounded-[28px] glow-border-luxe pink-glow-lg"
              >
                <div className="group relative rounded-[28px] overflow-hidden bg-black aspect-[4/5] w-full">
                  {!hasError ? (
                    <video
                      ref={videoRef}
                      src={floraReelVideo}
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                      onError={() => setHasError(true)}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#FFF8FA] p-8 text-center">
                      <FloraLogo variant="full" />
                    </div>
                  )}

                  {/* Subtle soft gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20 pointer-events-none" />

                  {/* Top Left Levitating Glass Card: NEW REEL */}
                  <div className="absolute top-5 left-5 sm:top-6 sm:left-6 px-4 py-2 rounded-2xl glass-antigravity flex items-center gap-2 pointer-events-none animate-levitate-gentle">
                    <span className="w-2 h-2 rounded-full bg-[#E94F91] animate-pulse shadow-[0_0_8px_#E94F91]" />
                    <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#E94F91]">
                      NEW REEL
                    </span>
                  </div>

                  {/* Top Right Controls: Sound & Play/Pause */}
                  <div className="absolute top-5 right-5 sm:top-6 sm:right-6 flex items-center gap-2 z-20">
                    <button
                      onClick={toggleMute}
                      aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
                      className="p-2.5 rounded-2xl glass-antigravity text-[#241B20] hover:text-[#E94F91] transition-all active:scale-90"
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause video' : 'Play video'}
                      className="p-2.5 rounded-2xl glass-antigravity text-[#241B20] hover:text-[#E94F91] transition-all active:scale-90"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Bottom Bar: Reel Title, View on Instagram Link & FLORA EDIT badge */}
                  <div className="absolute bottom-5 inset-x-5 sm:bottom-6 sm:inset-x-6 flex items-center justify-between gap-2 z-20">
                    <a
                      href="https://www.instagram.com/reel/Dcc_yb5o07e/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl glass-antigravity text-[#241B20] hover:text-[#E94F91] text-[10px] sm:text-[11px] font-bold tracking-[0.14em] uppercase transition-all active:scale-95"
                    >
                      <span>Watch on Instagram</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <div className="hidden sm:block px-4 py-2 rounded-2xl glass-antigravity animate-levitate-slow">
                      <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#241B20]">
                        FLORA EDIT 2026
                      </span>
                    </div>
                  </div>
                </div>
              </AntiGravityTiltCard>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
