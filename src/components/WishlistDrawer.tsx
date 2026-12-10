import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { LUXE_EASE } from './AntiGravityPrimitives';

export const WishlistDrawer: React.FC = () => {
  const {
    products,
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    setSelectedProduct,
  } = useShop();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsWishlistOpen(false)}
          className="fixed inset-0 z-50 overflow-hidden bg-[#241B20]/55 backdrop-blur-md"
        >
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-8 sm:pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.36, ease: LUXE_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-screen max-w-md glass-antigravity bg-white/95 shadow-[-20px_0_60px_rgba(233,79,145,0.22)] flex flex-col border-l border-[#F1D6E2]"
            >
              {/* Header */}
              <div className="p-6 border-b border-[#F1D6E2] flex items-center justify-between bg-white/80 backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#FFF0F6] border border-[#F8C9DC]">
                    <Heart className="w-4 h-4 text-[#E94F91] fill-[#E94F91]" />
                  </div>
                  <h2 className="text-base font-serif font-medium tracking-[0.16em] uppercase text-[#241B20]">
                    WISHLIST ({savedProducts.length})
                  </h2>
                </div>
                <button
                  onClick={() => setIsWishlistOpen(false)}
                  aria-label="Close wishlist"
                  className="p-2 rounded-2xl text-[#806F77] hover:bg-[#FFF0F6] hover:text-[#241B20] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {savedProducts.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6">
                    <div className="w-16 h-16 rounded-2xl glass-antigravity glow-border-luxe flex items-center justify-center mb-4 text-[#E94F91] animate-levitate-gentle">
                      <Heart className="w-8 h-8" />
                    </div>
                    <h3 className="text-base font-serif text-[#241B20] mb-1">
                      Your wishlist is empty
                    </h3>
                    <p className="text-xs text-[#806F77] max-w-xs mb-6 font-light">
                      Tap the heart icon on any piece to save it for later review.
                    </p>
                    <button
                      onClick={() => setIsWishlistOpen(false)}
                      className="px-6 py-3 rounded-2xl bg-[#241B20] text-white text-xs font-semibold tracking-wider uppercase shadow-md"
                    >
                      Explore Collection
                    </button>
                  </div>
                ) : (
                  savedProducts.map((product) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={product.id}
                      className="flex gap-4 p-3 rounded-2xl bg-white/85 border border-[#F1D6E2] shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div
                        onClick={() => {
                          setSelectedProduct(product);
                          setIsWishlistOpen(false);
                        }}
                        className="w-20 h-24 rounded-xl overflow-hidden bg-[#FFF0F6] shrink-0 cursor-pointer"
                      >
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] uppercase tracking-wider text-[#E94F91] font-bold">
                              {product.category}
                            </span>
                            <button
                              onClick={() => toggleWishlist(product.id)}
                              aria-label="Remove from wishlist"
                              className="text-[#806F77] hover:text-[#E94F91] transition-colors p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <h4
                            onClick={() => {
                              setSelectedProduct(product);
                              setIsWishlistOpen(false);
                            }}
                            className="text-xs font-serif font-medium text-[#241B20] line-clamp-1 cursor-pointer hover:text-[#E94F91]"
                          >
                            {product.name}
                          </h4>

                          <span className="text-xs font-black text-[#241B20] tabular-nums mt-1 block">
                            Rs. {product.price.toLocaleString()}
                          </span>
                        </div>

                        <button
                          onClick={() => addToCart(product, 1)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#E94F91] hover:text-[#241B20] transition-colors pt-2"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Move to Bag +
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
