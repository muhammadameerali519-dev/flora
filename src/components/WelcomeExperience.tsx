import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { FloraLogo } from './FloraLogo';

interface WelcomeExperienceProps {
  onComplete: () => void;
  forceShow?: boolean;
}

export const WelcomeExperience: React.FC<WelcomeExperienceProps> = ({ onComplete, forceShow }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // If not forced and already seen in this session, skip quickly unless forceShow
    if (!forceShow && sessionStorage.getItem('flora_luxe_welcomed') === 'true') {
      setIsVisible(false);
      onComplete();
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            handleDismiss();
          }, 350);
          return 100;
        }
        return prev + 4;
      });
    }, 45);

    return () => clearInterval(interval);
  }, [forceShow]);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem('flora_luxe_welcomed', 'true');
    } catch {
      // ignore
    }
    setIsVisible(false);
    setTimeout(onComplete, 500);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#FFF5F7] via-[#FFF9FA] to-[#FFFFFF] overflow-hidden select-none"
        >
          {/* Ambient breathing anti-gravity aura orbs */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/4 left-1/5 w-80 h-80 rounded-full bg-[#FDE7F1]/75 blur-3xl animate-aura-breathe" />
            <div className="absolute bottom-1/4 right-1/5 w-96 h-96 rounded-full bg-[#F8C9DC]/55 blur-3xl animate-orb-drift" />

            {/* Delicate animated petals */}
            {[...Array(9)].map((_, i) => (
              <span
                key={i}
                className="absolute text-[#E94F91]/40 text-lg animate-float-petal-slow pointer-events-none select-none drop-shadow-[0_0_8px_rgba(233,79,145,0.3)]"
                style={{
                  top: `${15 + i * 9}%`,
                  left: `${10 + ((i * 11) % 80)}%`,
                  animationDelay: `${i * 0.4}s`,
                  fontSize: `${14 + (i % 3) * 6}px`,
                }}
              >
                ❀
              </span>
            ))}
          </div>

          {/* Central Levitating Logo Lockup */}
          <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md">
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="animate-levitate-slow rounded-[30px]"
            >
              <FloraLogo variant="full" className="shadow-[0_24px_60px_rgba(233,79,145,0.28)]" />
            </motion.div>

            {/* Secondary tagline */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.35 }}
              className="mt-6 text-xs sm:text-sm tracking-[0.25em] uppercase text-[#806F77] font-bold"
            >
              Elegance, Curated for You.
            </motion.p>

            {/* Luminous progress indicator */}
            <div className="w-56 h-[3px] bg-[#F8C9DC]/70 rounded-full mt-8 overflow-hidden relative shadow-inner">
              <motion.div
                className="h-full bg-gradient-to-r from-[#F47C9E] via-[#E94F91] to-[#C93673] shadow-[0_0_12px_rgba(233,79,145,0.7)]"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'linear' }}
              />
            </div>

            {/* Quick Skip button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              onClick={handleDismiss}
              className="mt-8 inline-flex items-center gap-2 text-xs tracking-widest uppercase font-bold text-[#E94F91] hover:text-[#241B20] transition-all py-2.5 px-6 rounded-2xl glass-antigravity glow-border-luxe hover:scale-105 active:scale-95"
            >
              <span>Enter Maison</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
