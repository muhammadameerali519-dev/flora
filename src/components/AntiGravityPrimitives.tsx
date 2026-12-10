import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useReducedMotion,
  useMotionTemplate,
} from 'motion/react';

export const LUXE_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Detects whether the active input device is a fine pointer (desktop mouse/trackpad).
 * Keeps mobile & tablet touch devices ultra-responsive without heavy mouse listeners.
 */
export function useIsFinePointer(): boolean {
  const [isFine, setIsFine] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    setIsFine(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsFine(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return isFine;
}

/**
 * Global subtle anti-gravity atmosphere: drifting luminous orbs and light dust particles.
 */
export const AntiGravityCanvas: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  const particles = [
    { top: '12%', left: '8%', size: 6, delay: '0s', duration: '11s' },
    { top: '24%', left: '86%', size: 8, delay: '1.8s', duration: '13s' },
    { top: '42%', left: '14%', size: 5, delay: '3.2s', duration: '10s' },
    { top: '55%', left: '91%', size: 7, delay: '0.7s', duration: '12s' },
    { top: '68%', left: '22%', size: 6, delay: '2.5s', duration: '14s' },
    { top: '79%', left: '76%', size: 5, delay: '4.1s', duration: '11.5s' },
    { top: '18%', left: '52%', size: 4, delay: '2.2s', duration: '12.5s' },
    { top: '86%', left: '42%', size: 6, delay: '1.1s', duration: '13.5s' },
  ];

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      {/* Subtle luxury spatial grid aura */}
      <div
        className="absolute inset-0 opacity-[0.26]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(233, 79, 145, 0.14) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Ambient floating gradient orbs */}
      <div
        className={`absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-[#FDE7F1]/80 via-[#F8C9DC]/40 to-transparent blur-3xl ${
          shouldReduceMotion ? '' : 'animate-orb-drift'
        }`}
      />
      <div
        className={`hidden md:block absolute top-[38%] -right-32 w-[480px] h-[480px] rounded-full bg-gradient-to-tl from-[#E94F91]/12 via-[#FDE7F1]/65 to-transparent blur-3xl ${
          shouldReduceMotion ? '' : 'animate-orb-drift'
        }`}
        style={{ animationDelay: '5s' }}
      />
      <div
        className={`hidden lg:block absolute bottom-[-10%] left-[20%] w-[440px] h-[440px] rounded-full bg-gradient-to-tr from-[#F8C9DC]/45 via-[#FFF0F6]/70 to-transparent blur-3xl ${
          shouldReduceMotion ? '' : 'animate-aura-breathe'
        }`}
      />

      {/* Subtle floating luminous dust particles */}
      {!shouldReduceMotion &&
        particles.map((p, idx) => (
          <span
            key={idx}
            className="hidden sm:block absolute rounded-full bg-gradient-to-br from-white via-[#F8C9DC] to-[#E94F91]/60 shadow-[0_0_12px_rgba(233,79,145,0.4)] animate-particle-float"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
    </div>
  );
};

/**
 * Interactive cursor light halo on desktop fine-pointer devices.
 */
export const CursorGlowField: React.FC = () => {
  const isFine = useIsFinePointer();
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const springX = useSpring(mouseX, { stiffness: 180, damping: 28, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 180, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (!isFine || shouldReduceMotion) return;

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - 180);
      mouseY.set(e.clientY - 180);
      if (!visible) setVisible(true);
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [isFine, shouldReduceMotion, visible, mouseX, mouseY]);

  if (!isFine || shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 w-[360px] h-[360px] rounded-full pointer-events-none z-20 will-change-transform"
      style={{
        x: springX,
        y: springY,
        opacity: visible ? 0.55 : 0,
        background:
          'radial-gradient(circle, rgba(233,79,145,0.13) 0%, rgba(248,201,220,0.09) 38%, transparent 72%)',
      }}
    />
  );
};

/**
 * Luminous top scroll progress line synced to viewport scroll depth.
 */
export const ScrollProgressOrbital: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none bg-transparent"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full origin-left bg-gradient-to-r from-[#F8C9DC] via-[#E94F91] to-[#C93673] shadow-[0_0_12px_rgba(233,79,145,0.7)]"
      />
    </div>
  );
};

/**
 * 3D Perspective Anti-Gravity Card with mouse-tracked tilt + specular glass sheen.
 * Falls back cleanly to smooth vertical lift on mobile/touch or reduced motion.
 */
interface AntiGravityTiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
  glowOnHover?: boolean;
}

export const AntiGravityTiltCard: React.FC<AntiGravityTiltCardProps> = ({
  children,
  className = '',
  onClick,
  maxTilt = 7,
  glowOnHover = true,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isFine = useIsFinePointer();
  const shouldReduceMotion = useReducedMotion();

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const [hovered, setHovered] = useState(false);

  const rotateX = useSpring(rotateXRaw, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 220, damping: 24 });

  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.38) 0%, rgba(253,231,241,0.12) 35%, transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFine || shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rotateXRaw.set((0.5 - py) * maxTilt * 2);
    rotateYRaw.set((px - 0.5) * maxTilt * 2);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseEnter = () => setHovered(true);

  const handleMouseLeave = () => {
    setHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      whileHover={shouldReduceMotion ? undefined : { y: -6 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.28, ease: LUXE_EASE }}
      style={
        isFine && !shouldReduceMotion
          ? {
              transformPerspective: 1000,
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={`relative will-change-transform ${
        glowOnHover && hovered ? 'pink-glow-lg' : ''
      } ${className}`}
    >
      {children}

      {/* Specular moving light reflection on desktop hover */}
      {isFine && !shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 rounded-[inherit] pointer-events-none transition-opacity duration-300"
          style={{
            background: glareBg,
            opacity: hovered ? 1 : 0,
          }}
        />
      )}
    </motion.div>
  );
};

/**
 * Magnetic interactive wrapper for CTA buttons & links.
 */
interface MagneticWrapperProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const MagneticWrapper: React.FC<MagneticWrapperProps> = ({
  children,
  className = 'inline-block',
  strength = 0.22,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isFine = useIsFinePointer();
  const shouldReduceMotion = useReducedMotion();

  const xRaw = useMotionValue(0);
  const yRaw = useMotionValue(0);
  const x = useSpring(xRaw, { stiffness: 260, damping: 20, mass: 0.35 });
  const y = useSpring(yRaw, { stiffness: 260, damping: 20, mass: 0.35 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFine || shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    xRaw.set(dx * strength);
    yRaw.set(dy * strength);
  };

  const handleMouseLeave = () => {
    xRaw.set(0);
    yRaw.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={isFine && !shouldReduceMotion ? { x, y } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Staggered scroll-triggered reveal container & child item.
 */
interface AntiGravityRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export const AntiGravityReveal: React.FC<AntiGravityRevealProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 28,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay, ease: LUXE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
