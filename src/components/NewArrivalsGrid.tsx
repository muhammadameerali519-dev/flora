import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ShoppingBag, MessageCircle } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import {
  AntiGravityReveal,
  AntiGravityTiltCard,
  LUXE_EASE,
  MagneticWrapper,
} from './AntiGravityPrimitives';

export const NewArrivalsGrid: React.FC = () => {
  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setSelectedProduct,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
  } = useShop();

  const [filter, setFilter] = useState<string>(selectedCategoryFilter || 'ALL');

  const activeFilter = selectedCategoryFilter !== 'All' && selectedCategoryFilter !== 'ALL'
    ? selectedCategoryFilter
    : filter;

  const categories = ['ALL', 'JEWELRY', 'ACCESSORIES', 'BEAUTY', 'FEATURED'];

  const filteredProducts = products.filter((p) => {
    if (activeFilter.toUpperCase() === 'ALL') return true;
    if (activeFilter.toUpperCase() === 'FEATURED') return p.isFeatured;
    return p.category.toUpperCase() === activeFilter.toUpperCase();
  });

  const handleFilterChange = (cat: string) => {
    setFilter(cat);
    setSelectedCategoryFilter(cat);
  };

  return (
    <section id="shop" className="py-24 bg-transparent relative border-t border-[#F1D6E2]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Title & Subtitle */}
        <AntiGravityReveal className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-4 py-1 rounded-full bg-[#FFF0F6] border border-[#F8C9DC] text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#E94F91] mb-3">
            FRESH CURATIONS
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#241B20] tracking-[-0.03em] uppercase">
            NEW ARRIVALS
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#806F77] font-medium">
            Fresh pieces. Timeless elegance.
          </p>

          {/* Animated Glass Filter Dock */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 p-2 glass-antigravity glow-border-luxe rounded-2xl max-w-fit mx-auto">
            {categories.map((cat) => {
              const isSelected = activeFilter.toUpperCase() === cat.toUpperCase();
              return (
                <button
                  key={cat}
                  onClick={() => handleFilterChange(cat)}
                  className={`relative px-5 py-2 text-xs font-bold tracking-[0.16em] uppercase rounded-xl transition-all duration-300 whitespace-nowrap ${
                    isSelected
                      ? 'text-white'
                      : 'text-[#806F77] hover:text-[#241B20]'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeFilterPill"
                      className="absolute inset-0 bg-gradient-to-r from-[#E94F91] to-[#C93673] rounded-xl shadow-[0_4px_16px_rgba(233,79,145,0.45)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </AntiGravityReveal>

        {/* Product Grid or Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 px-6 text-center rounded-[28px] glass-antigravity glow-border-luxe max-w-lg mx-auto">
            <ShoppingBag className="w-10 h-10 text-[#E94F91] mx-auto mb-3 opacity-70 animate-levitate-gentle" />
            <h3 className="text-base font-bold uppercase tracking-wider text-[#241B20]">
              New Collections Arriving Soon
            </h3>
            <p className="mt-1 text-xs text-[#806F77] leading-relaxed">
              Our atelier is curating new bespoke jewelry and luxury accessories. Contact our Concierge directly on WhatsApp for custom orders.
            </p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <AnimatePresence>
              {filteredProducts.map((product, idx) => {
                const isSaved = isInWishlist(product.id);

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.24), ease: LUXE_EASE }}
                    key={product.id}
                  >
                    <AntiGravityTiltCard
                      maxTilt={6}
                      className="group relative h-full rounded-[24px] glass-antigravity glow-border-luxe p-4 flex flex-col justify-between"
                    >
                      <div>
                        {/* Image Container with Badges */}
                        <div className="relative aspect-[3/4] w-full rounded-[18px] overflow-hidden bg-[#FFF0F6] mb-4">
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 cursor-pointer"
                            onClick={() => setSelectedProduct(product)}
                            referrerPolicy="no-referrer"
                          />

                          {/* Wishlist Heart */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(product.id);
                            }}
                            aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
                            className={`absolute top-3 right-3 p-2.5 rounded-2xl backdrop-blur-md transition-all shadow-sm ${
                              isSaved
                                ? 'bg-[#E94F91] text-white shadow-[0_0_16px_rgba(233,79,145,0.6)]'
                                : 'glass-antigravity text-[#241B20] hover:text-[#E94F91]'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isSaved ? 'fill-current scale-110' : ''
                              }`}
                            />
                          </button>

                          {/* Badge */}
                          {product.badge && (
                            <div className="absolute top-3 left-3 bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-xl shadow-[0_4px_12px_rgba(233,79,145,0.45)]">
                              {product.badge}
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <span className="text-[10px] uppercase tracking-wider text-[#E94F91] font-bold block mb-1">
                          {product.category}
                        </span>

                        <h3
                          onClick={() => setSelectedProduct(product)}
                          className="text-base font-bold text-[#241B20] line-clamp-1 cursor-pointer group-hover:text-[#E94F91] transition-colors"
                        >
                          {product.name}
                        </h3>

                        <p className="text-xs text-[#806F77] line-clamp-1 mt-1 font-medium">
                          {product.materials}
                        </p>
                      </div>

                      {/* Price & Add to Bag */}
                      <div className="mt-4 pt-3 border-t border-[#F1D6E2] flex items-center justify-between">
                        <span className="text-base font-black text-[#241B20] tabular-nums">
                          Rs. {product.price.toLocaleString()}
                        </span>

                        <MagneticWrapper strength={0.2}>
                          <button
                            onClick={() => addToCart(product, 1)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-[11px] font-bold tracking-[0.14em] uppercase shadow-[0_4px_14px_rgba(233,79,145,0.35)] hover:shadow-[0_6px_20px_rgba(233,79,145,0.5)] transition-all hover:scale-105 active:scale-95"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </MagneticWrapper>
                      </div>
                    </AntiGravityTiltCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* FOR MORE PRODUCTS CONTACT ON WHATSAPP Floating Glass Banner */}
        <AntiGravityReveal delay={0.12} className="mt-16 max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-[28px] glass-antigravity glow-border-luxe pink-glow p-6 sm:p-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left relative z-10">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 border border-[#F1D6E2] text-[11px] font-black uppercase tracking-widest text-[#E94F91] shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse shadow-[0_0_8px_#25D366]" />
                  Exclusive Atelier Catalog
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-montserrat-extrabold uppercase text-[#241B20] tracking-tight">
                  FOR MORE PRODUCTS CONTACT ON WHATSAPP
                </h3>
                <p className="text-xs sm:text-sm text-[#806F77] font-medium max-w-xl">
                  Looking for unreleased luxury pieces, custom jewelry designs, matching sets, or bridal curations? Connect directly with our concierge team.
                </p>
              </div>

              <MagneticWrapper strength={0.22}>
                <a
                  href="https://wa.me/923264238154?text=Hello%20FLORA%20LUXE%20Concierge,%20I%20would%20like%20to%20view%20more%20products%20and%20exclusive%20catalog%20curations."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs sm:text-sm font-montserrat-extrabold uppercase tracking-wider shadow-[0_10px_28px_rgba(37,211,102,0.38)] hover:shadow-[0_14px_34px_rgba(37,211,102,0.5)] hover:scale-105 active:scale-95 transition-all whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-5 h-5 fill-current" />
                  <span>Chat on WhatsApp</span>
                </a>
              </MagneticWrapper>
            </div>

            {/* Ambient glow embellishment */}
            <div className="absolute -right-8 -bottom-8 w-52 h-52 rounded-full bg-[#E94F91]/15 blur-3xl pointer-events-none animate-aura-breathe" />
          </div>
        </AntiGravityReveal>
      </div>
    </section>
  );
};
