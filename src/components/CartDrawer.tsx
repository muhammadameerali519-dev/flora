import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, ShoppingBag, ArrowRight, MessageCircle, Sparkles } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { LUXE_EASE, MagneticWrapper } from './AntiGravityPrimitives';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQuantity,
    cartSubtotal,
    cartCount,
    setIsCheckoutOpen,
  } = useShop();

  const orderSummaryText = cart
    .map(
      (item) =>
        `- ${item.product.name} (Qty: ${item.quantity}${item.selectedColor ? `, Color: ${item.selectedColor}` : ''}${item.selectedSize ? `, Size: ${item.selectedSize}` : ''}) - Rs. ${(item.product.price * item.quantity).toLocaleString()}`
    )
    .join('\n');

  const whatsappCheckoutUrl = `https://wa.me/923264238154?text=${encodeURIComponent(
    `Hi FLORA LUXE, I would like to place an order for the following items:\n\n${orderSummaryText}\n\nSubtotal: Rs. ${cartSubtotal.toLocaleString()}\nPlease guide me with delivery and payment options.`
  )}`;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsCartOpen(false)}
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
                    <ShoppingBag className="w-4 h-4 text-[#E94F91]" />
                  </div>
                  <h2 className="text-base font-serif font-medium tracking-[0.16em] uppercase text-[#241B20]">
                    SHOPPING BAG ({cartCount})
                  </h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Close cart"
                  className="p-2 rounded-2xl text-[#806F77] hover:bg-[#FFF0F6] hover:text-[#241B20] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Complimentary packaging banner */}
              <div className="bg-gradient-to-r from-[#FFF0F6] via-[#FDE7F1] to-[#FFF0F6] px-6 py-2.5 border-b border-[#F1D6E2]/70 flex items-center gap-2 text-xs text-[#C93673] font-medium">
                <Sparkles className="w-3.5 h-3.5 text-[#E94F91] shrink-0 animate-pulse" />
                <span>Includes complimentary signature pink gift box & ribbon</span>
              </div>

              {/* Cart Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6">
                    <div className="w-16 h-16 rounded-2xl glass-antigravity glow-border-luxe flex items-center justify-center mb-4 text-[#E94F91] animate-levitate-gentle">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <h3 className="text-base font-serif text-[#241B20] mb-1">
                      Your bag is empty
                    </h3>
                    <p className="text-xs text-[#806F77] max-w-xs mb-6 font-light">
                      Explore our curated creations and find the perfect addition to your collection.
                    </p>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="px-6 py-3 rounded-2xl bg-[#241B20] text-white text-xs font-semibold tracking-wider uppercase shadow-md hover:bg-black transition-colors"
                    >
                      Discover Collections
                    </button>
                  </div>
                ) : (
                  cart.map((item, idx) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={`${item.product.id}-${item.selectedColor}-${item.selectedSize}-${idx}`}
                      className="flex gap-4 p-3 rounded-2xl bg-white/85 border border-[#F1D6E2] shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="w-20 h-24 rounded-xl overflow-hidden bg-[#FFF0F6] shrink-0">
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-serif font-medium text-[#241B20] line-clamp-1">
                              {item.product.name}
                            </h4>
                            <button
                              onClick={() =>
                                removeFromCart(item.product.id, item.selectedColor, item.selectedSize)
                              }
                              aria-label="Remove item"
                              className="text-[#806F77] hover:text-[#E94F91] transition-colors p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-[10px] text-[#806F77] mt-0.5 space-x-1">
                            {item.selectedColor && <span>Tone: {item.selectedColor}</span>}
                            {item.selectedSize && <span>· Size: {item.selectedSize}</span>}
                          </div>

                          <span className="text-xs font-semibold text-[#241B20] tabular-nums mt-1 block">
                            Rs. {item.product.price.toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center border border-[#F1D6E2] rounded-xl bg-white px-2 py-0.5">
                            <button
                              onClick={() =>
                                updateCartQuantity(
                                  item.product.id,
                                  item.quantity - 1,
                                  item.selectedColor,
                                  item.selectedSize
                                )
                              }
                              className="text-xs px-1.5 text-[#806F77] hover:text-[#241B20]"
                            >
                              -
                            </button>
                            <span className="text-xs font-semibold px-2 tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateCartQuantity(
                                  item.product.id,
                                  item.quantity + 1,
                                  item.selectedColor,
                                  item.selectedSize
                                )
                              }
                              className="text-xs px-1.5 text-[#806F77] hover:text-[#241B20]"
                            >
                              +
                            </button>
                          </div>

                          <span className="text-xs font-black text-[#241B20] tabular-nums">
                            Rs. {(item.product.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Footer with Subtotal & Actions */}
              {cart.length > 0 && (
                <div className="p-6 border-t border-[#F1D6E2] bg-white/90 backdrop-blur-md space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#806F77]">
                    <span>Shipping</span>
                    <span className="text-[#059669] font-semibold">Complimentary Global</span>
                  </div>

                  <div className="flex items-baseline justify-between text-base font-serif font-medium text-[#241B20] pt-2 border-t border-[#F1D6E2]/70">
                    <span>Total Estimated</span>
                    <span className="text-xl tabular-nums font-black">
                      Rs. {cartSubtotal.toLocaleString()}
                    </span>
                  </div>

                  <MagneticWrapper className="w-full" strength={0.14}>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        setIsCheckoutOpen(true);
                      }}
                      className="group relative w-full py-4 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_28px_rgba(233,79,145,0.42)] hover:shadow-[0_14px_34px_rgba(233,79,145,0.58)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 overflow-hidden"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-[-18deg] animate-button-shine pointer-events-none"
                      />
                      <span className="relative z-10">PROCEED TO CHECKOUT</span>
                      <ArrowRight className="relative z-10 w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </MagneticWrapper>

                  <a
                    href={whatsappCheckoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold tracking-[0.16em] uppercase shadow-[0_8px_22px_rgba(37,211,102,0.35)] transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>CHECKOUT VIA WHATSAPP CONCIERGE</span>
                  </a>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
