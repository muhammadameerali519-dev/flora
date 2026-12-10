import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Heart, ShoppingBag, Menu, X, Sparkles, ArrowRight, Lock, MessageCircle } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { FloraLogo } from './FloraLogo';
import { LUXE_EASE, MagneticWrapper } from './AntiGravityPrimitives';

interface NavbarProps {
  onReplayWelcome?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onReplayWelcome }) => {
  const {
    cartCount,
    setIsCartOpen,
    wishlist,
    setIsWishlistOpen,
    setIsSearchOpen,
    activeTab,
    setActiveTab,
    setIsAdminOpen,
    siteSettings,
  } = useShop();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Home', tab: 'home', href: '#home' },
    { label: 'Shop', tab: 'shop', href: '#shop' },
    { label: 'Collections', tab: 'collections', href: '#collections' },
    { label: 'New Arrivals', tab: 'new-arrivals', href: '#new-arrivals' },
    { label: 'About', tab: 'about', href: '#about' },
    { label: 'Contact', tab: 'contact', href: '#contact' },
  ];

  const handleNavClick = (tab: string, href: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleShopNow = () => {
    setActiveTab('shop');
    setMobileMenuOpen(false);
    const element = document.getElementById('shop');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-300">
      {/* TOP ANNOUNCEMENT BAR */}
      <div className="relative h-10 bg-gradient-to-r from-[#C93673] via-[#E94F91] to-[#C93673] animate-gradient-flow text-white flex items-center justify-center px-3 sm:px-4 text-center text-[10px] sm:text-xs tracking-[0.14em] sm:tracking-[0.16em] uppercase font-bold shadow-sm overflow-hidden">
        <span
          aria-hidden="true"
          className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-button-shine pointer-events-none"
        />
        <a
          href="https://wa.me/923264238154?text=Hello%20FLORA%20LUXE,%20I%20would%20like%20to%20view%20more%20products%20and%20exclusive%20curations."
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 flex items-center gap-2 hover:underline hover:opacity-95 transition-opacity truncate max-w-full"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#25D366] fill-[#25D366] shrink-0" />
          <span className="truncate">{siteSettings.announcementText || 'FOR MORE PRODUCTS CONTACT ON WHATSAPP: +92 326 4238154'}</span>
          <span className="hidden md:inline text-white/70 shrink-0">·</span>
          <span className="hidden md:inline text-white/90 shrink-0">DELIVERY ACROSS PAKISTAN</span>
        </a>
      </div>

      {/* FLOATING GLASSMORPHIC NAVIGATION DOCK */}
      <div
        className={`transition-all duration-500 ${
          isScrolled ? 'px-3 sm:px-6 lg:px-8 pt-2.5' : 'px-0 pt-0'
        }`}
      >
        <nav
          className={`transition-all duration-500 mx-auto ${
            isScrolled
              ? 'max-w-7xl rounded-[24px] glass-antigravity glow-border-luxe pink-glow'
              : 'w-full bg-white/80 backdrop-blur-xl border-b border-[#F1D6E2]/80 shadow-[0_8px_30px_rgba(241,214,226,0.28)]'
          }`}
        >
          <div
            className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-500 ${
              isScrolled ? 'h-16 sm:h-[70px]' : 'h-20'
            }`}
          >
            {/* Left: FLORA LUXE Logo */}
            <div className="flex items-center shrink-0">
              <button
                onClick={() => handleNavClick('home', '#home')}
                className="group flex items-center focus-visible:outline-none transition-transform duration-300 hover:scale-[1.02]"
                aria-label="FLORA LUXE Home"
              >
                <FloraLogo variant="horizontal" />
              </button>
            </div>

            {/* Center Navigation with Animated Squircle Indicator */}
            <div className="hidden lg:flex items-center gap-2 xl:gap-3 bg-[#FFF0F6]/60 px-2 py-1.5 rounded-full border border-[#F1D6E2]/70 backdrop-blur-md">
              {navLinks.map((link) => {
                const isActive = activeTab === link.tab;
                return (
                  <button
                    key={link.label}
                    onClick={() => handleNavClick(link.tab, link.href)}
                    className={`relative px-4 py-2 rounded-full text-[11px] xl:text-xs tracking-[0.16em] uppercase transition-colors focus-visible:outline-none whitespace-nowrap ${
                      isActive
                        ? 'text-white font-black'
                        : 'text-[#241B20] font-bold hover:text-[#E94F91]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#E94F91] to-[#C93673] shadow-[0_4px_16px_rgba(233,79,145,0.45)]"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Right: Search, Wishlist, Bag, and Magnetic Luxury Pink Button "SHOP NOW" */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <button
                onClick={() => setIsSearchOpen(true)}
                aria-label="Search collection"
                className="p-2.5 text-[#241B20] hover:text-[#E94F91] hover:bg-[#FDE7F1]/80 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#E94F91]"
              >
                <Search className="w-5 h-5 stroke-[2.2]" />
              </button>

              <button
                onClick={() => setIsWishlistOpen(true)}
                aria-label="View saved items"
                className="p-2.5 text-[#241B20] hover:text-[#E94F91] hover:bg-[#FDE7F1]/80 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 relative focus-visible:ring-2 focus-visible:ring-[#E94F91]"
              >
                <Heart className="w-5 h-5 stroke-[2.2]" />
                {wishlist.length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-1 right-1 w-4 h-4 bg-[#E94F91] text-white text-[9px] font-black flex items-center justify-center rounded-full tabular-nums shadow-[0_0_10px_rgba(233,79,145,0.6)]"
                  >
                    {wishlist.length}
                  </motion.span>
                )}
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                aria-label="Shopping bag"
                className="p-2.5 text-[#241B20] hover:text-[#E94F91] hover:bg-[#FDE7F1]/80 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 relative focus-visible:ring-2 focus-visible:ring-[#E94F91]"
              >
                <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-1 right-1 w-4 h-4 bg-[#241B20] text-white text-[9px] font-black flex items-center justify-center rounded-full tabular-nums shadow-sm"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </button>

              <MagneticWrapper className="hidden sm:inline-block" strength={0.2}>
                <button
                  onClick={handleShopNow}
                  className="group relative inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-bold tracking-[0.16em] uppercase shadow-[0_6px_22px_rgba(233,79,145,0.42)] hover:shadow-[0_10px_30px_rgba(233,79,145,0.58)] transition-all duration-300 hover:scale-[1.03] active:scale-95 overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-[-18deg] animate-button-shine pointer-events-none"
                  />
                  <span className="relative z-10">SHOP NOW</span>
                  <ArrowRight className="relative z-10 w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </MagneticWrapper>

              <button
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open mobile menu"
                className="lg:hidden p-2.5 text-[#241B20] hover:text-[#E94F91] hover:bg-[#FDE7F1]/80 rounded-2xl transition-colors ml-0.5"
              >
                <Menu className="w-6 h-6 stroke-[2.4]" />
              </button>
            </div>
          </div>
        </nav>
      </div>

      {/* Full-Screen Glassmorphic Anti-Gravity Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.32, ease: LUXE_EASE }}
            className="fixed inset-0 z-50 bg-gradient-to-b from-[#FFF9FC] via-[#FDE7F1] to-[#FFF0F6] backdrop-blur-2xl flex flex-col p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-5 border-b border-[#F1D6E2]">
              <FloraLogo variant="horizontal" />
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close mobile menu"
                className="p-2.5 rounded-2xl glass-antigravity text-[#241B20] hover:text-[#E94F91]"
              >
                <X className="w-6 h-6 stroke-[2.5]" />
              </button>
            </div>

            <div className="flex-1 py-7 flex flex-col gap-3">
              {navLinks.map((link, idx) => (
                <motion.button
                  key={link.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + idx * 0.05, ease: LUXE_EASE }}
                  onClick={() => handleNavClick(link.tab, link.href)}
                  className={`text-left text-xl font-black uppercase tracking-[0.14em] px-4 py-3.5 rounded-2xl transition-all ${
                    activeTab === link.tab
                      ? 'bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white shadow-[0_8px_24px_rgba(233,79,145,0.35)]'
                      : 'glass-antigravity text-[#241B20] hover:text-[#E94F91]'
                  }`}
                >
                  {link.label}
                </motion.button>
              ))}
            </div>

            <div className="pt-5 border-t border-[#F1D6E2] space-y-3">
              <button
                onClick={handleShopNow}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-black tracking-[0.2em] uppercase shadow-[0_10px_28px_rgba(233,79,145,0.4)] flex items-center justify-center gap-2"
              >
                <span>SHOP NOW</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="https://wa.me/923264238154"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-2xl glass-antigravity text-[#241B20] text-xs font-bold tracking-[0.18em] uppercase text-center block"
              >
                WhatsApp Concierge
              </a>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsAdminOpen(true);
                }}
                className="w-full py-3.5 rounded-2xl bg-white/80 text-[#E94F91] border border-[#F1D6E2] text-xs font-bold tracking-[0.18em] uppercase flex items-center justify-center gap-2 shadow-sm"
              >
                <Lock className="w-4 h-4" />
                <span>Admin Portal Login</span>
              </button>

              {onReplayWelcome && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onReplayWelcome();
                  }}
                  className="w-full text-center text-xs font-bold text-[#806F77] py-2 flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E94F91]" />
                  <span>Replay Brand Welcome Experience</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
