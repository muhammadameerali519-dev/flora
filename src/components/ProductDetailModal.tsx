import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, ShoppingBag, MessageCircle, Share2, ShieldCheck, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { LUXE_EASE, MagneticWrapper } from './AntiGravityPrimitives';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProduct,
    setSelectedProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setIsCheckoutOpen,
    showToast,
    products,
  } = useShop();

  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  const product = selectedProduct;
  const isSaved = product ? isInWishlist(product.id) : false;
  const activeColor = selectedColor || (product?.colors && product.colors[0]?.name);
  const activeSize = selectedSize || (product?.sizes && product.sizes[0]);

  const whatsappOrderUrl = product
    ? `https://wa.me/923264238154?text=${encodeURIComponent(
        `Hi FLORA LUXE, I would like to order ${product.name}.`
      )}`
    : '#';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity, activeColor, activeSize);
    setSelectedProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleShare = () => {
    if (!product) return;
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: product.tagline,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('Link Copied', 'Product link copied to clipboard');
    }
  };

  const relatedProducts = product
    ? products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3)
    : [];

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 z-50 overflow-y-auto bg-[#241B20]/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.35, ease: LUXE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="glass-antigravity glow-border-luxe pink-glow-lg bg-white/95 rounded-[28px] max-w-5xl w-full max-h-[92vh] overflow-y-auto relative"
          >
            {/* Sticky Glass Header */}
            <div className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl px-6 py-4 border-b border-[#F1D6E2] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[11px] tracking-[0.2em] uppercase font-bold text-[#E94F91]">
                  FLORA LUXE · {product.category}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleShare}
                  aria-label="Share product"
                  className="p-2 rounded-2xl text-[#806F77] hover:bg-[#FFF0F6] hover:text-[#E94F91] transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`p-2 rounded-2xl transition-colors ${
                    isSaved ? 'text-[#E94F91] bg-[#FFF0F6]' : 'text-[#806F77] hover:text-[#E94F91]'
                  }`}
                >
                  <Heart className="w-5 h-5" fill={isSaved ? 'currentColor' : 'none'} />
                </button>
                <button
                  onClick={() => setSelectedProduct(null)}
                  aria-label="Close modal"
                  className="p-2 rounded-2xl text-[#806F77] hover:bg-[#FFF0F6] hover:text-[#241B20] transition-colors ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                {/* Left Column: Image Gallery & Zoom */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                  <div
                    onMouseEnter={() => setIsZoomed(true)}
                    onMouseLeave={() => setIsZoomed(false)}
                    onMouseMove={handleMouseMove}
                    className="relative aspect-[4/5] w-full rounded-[24px] overflow-hidden bg-[#FFF0F6] border border-[#F1D6E2] cursor-crosshair select-none shadow-lg"
                  >
                    <img
                      src={product.images[selectedImgIndex] || product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover object-center transition-transform duration-200"
                      style={{
                        transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                        transform: isZoomed ? 'scale(1.8)' : 'scale(1)',
                      }}
                      referrerPolicy="no-referrer"
                    />

                    <div className="absolute bottom-3 right-3 text-[10px] tracking-wider text-[#241B20] font-bold glass-antigravity px-3 py-1 rounded-xl pointer-events-none">
                      Hover to zoom
                    </div>
                  </div>

                  {product.images.length > 1 && (
                    <div className="flex gap-3">
                      {product.images.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedImgIndex(idx)}
                          className={`relative w-20 h-24 rounded-2xl overflow-hidden border-2 transition-all ${
                            selectedImgIndex === idx
                              ? 'border-[#E94F91] shadow-[0_0_16px_rgba(233,79,145,0.35)]'
                              : 'border-transparent opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={img}
                            alt={`${product.name} view ${idx + 1}`}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: Purchasing Module */}
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-[0.2em] font-bold text-[#E94F91] block mb-1">
                      {product.category}
                    </span>

                    <h1 className="text-2xl sm:text-3xl font-black text-[#241B20] tracking-tight">
                      {product.name}
                    </h1>

                    <p className="mt-1 text-xs text-[#806F77] font-medium">
                      {product.tagline}
                    </p>

                    <div className="mt-4 flex items-baseline gap-3 flex-wrap">
                      <span className="text-3xl font-black text-[#241B20] tabular-nums">
                        Rs. {product.price.toLocaleString()}
                      </span>
                      {product.originalPrice && (
                        <span className="text-sm text-[#806F77] line-through tabular-nums font-semibold">
                          Rs. {product.originalPrice.toLocaleString()}
                        </span>
                      )}
                      <span className="text-xs text-[#059669] font-bold bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
                        Complimentary VIP Packaging
                      </span>
                    </div>

                    <div className="w-full h-[1px] bg-[#F1D6E2] my-6" />

                    <p className="text-sm text-[#806F77] font-medium leading-[1.6]">
                      {product.description}
                    </p>

                    {product.colors && product.colors.length > 0 && (
                      <div className="mt-6">
                        <span className="text-xs tracking-wider uppercase font-bold text-[#241B20] block mb-2">
                          Tone / Finish: <span className="font-medium text-[#806F77]">{activeColor}</span>
                        </span>
                        <div className="flex items-center gap-3">
                          {product.colors.map((c) => (
                            <button
                              key={c.name}
                              onClick={() => setSelectedColor(c.name)}
                              className={`p-1 rounded-full transition-all ${
                                activeColor === c.name
                                  ? 'ring-2 ring-[#E94F91] ring-offset-2'
                                  : 'hover:scale-105'
                              }`}
                            >
                              <span
                                className="w-6 h-6 rounded-full block border border-black/10 shadow-inner"
                                style={{ backgroundColor: c.hex }}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {product.sizes && product.sizes.length > 0 && (
                      <div className="mt-6">
                        <span className="text-xs tracking-wider uppercase font-bold text-[#241B20] block mb-2">
                          Dimension / Size:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {product.sizes.map((s) => (
                            <button
                              key={s}
                              onClick={() => setSelectedSize(s)}
                              className={`px-4 py-2 text-xs rounded-xl font-bold tracking-wide transition-all ${
                                activeSize === s
                                  ? 'bg-[#241B20] text-white shadow-sm'
                                  : 'bg-[#FFF0F6] text-[#241B20] hover:bg-[#FDE7F1] border border-[#F1D6E2]'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-6 flex items-center gap-4">
                      <span className="text-xs tracking-wider uppercase font-bold text-[#241B20]">
                        Quantity:
                      </span>
                      <div className="flex items-center border border-[#F1D6E2] rounded-2xl bg-[#FFF9FC] px-2 py-0.5">
                        <button
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="px-2.5 py-1 text-sm font-bold hover:text-[#E94F91]"
                        >
                          -
                        </button>
                        <span className="px-2.5 text-xs font-black tabular-nums text-[#241B20]">
                          {quantity}
                        </span>
                        <button
                          onClick={() => setQuantity((q) => q + 1)}
                          className="px-2.5 py-1 text-sm font-bold hover:text-[#E94F91]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-8 space-y-3">
                    <MagneticWrapper className="w-full" strength={0.14}>
                      <button
                        onClick={() => addToCart(product, quantity, activeColor, activeSize)}
                        className="group relative w-full py-4 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_28px_rgba(233,79,145,0.42)] hover:shadow-[0_14px_34px_rgba(233,79,145,0.58)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 overflow-hidden"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-[-18deg] animate-button-shine pointer-events-none"
                        />
                        <ShoppingBag className="relative z-10 w-4 h-4" />
                        <span className="relative z-10">
                          Add to Bag (Rs. {(product.price * quantity).toLocaleString()})
                        </span>
                      </button>
                    </MagneticWrapper>

                    <button
                      onClick={handleBuyNow}
                      className="w-full py-3.5 rounded-2xl bg-[#241B20] hover:bg-black text-white text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 shadow-md"
                    >
                      Buy Now · Immediate Dispatch
                    </button>

                    <a
                      href={whatsappOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 rounded-2xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#128C7E] text-xs font-bold tracking-[0.16em] uppercase transition-all duration-300 flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366] fill-[#25D366]" />
                      ORDER VIA WHATSAPP
                    </a>

                    <a
                      href="https://wa.me/923264238154?text=Hello%20FLORA%20LUXE,%20I%20am%20viewing%20your%20products%20and%20would%20like%20to%20see%20more%20designs%20and%20catalog%20options."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-2xl bg-[#FFF0F6] hover:bg-[#FDE7F1] border border-[#F1D6E2] text-[#241B20] text-[11px] font-montserrat-extrabold tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 text-center"
                    >
                      <span className="text-[#25D366] font-bold">●</span>
                      FOR MORE PRODUCTS CONTACT ON WHATSAPP
                    </a>
                  </div>

                  {/* Trust Badges */}
                  <div className="mt-8 pt-6 border-t border-[#F1D6E2] grid grid-cols-2 gap-4 text-left">
                    <div className="flex items-start gap-2 text-xs text-[#806F77] font-medium">
                      <ShieldCheck className="w-4 h-4 text-[#E94F91] shrink-0 mt-0.5" />
                      <span>100% Authentic Handcrafted Quality</span>
                    </div>
                    <div className="flex items-start gap-2 text-xs text-[#806F77] font-medium">
                      <Truck className="w-4 h-4 text-[#E94F91] shrink-0 mt-0.5" />
                      <span>Insured Global Tracked Delivery</span>
                    </div>
                  </div>
                </div>
              </div>

              {relatedProducts.length > 0 && (
                <div className="mt-14 pt-8 border-t border-[#F1D6E2]">
                  <h2 className="text-xl font-black uppercase tracking-tight text-[#241B20] mb-6">
                    YOU MAY ALSO LIKE
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {relatedProducts.map((rel) => (
                      <div
                        key={rel.id}
                        onClick={() => {
                          setSelectedProduct(rel);
                          setSelectedImgIndex(0);
                        }}
                        className="group cursor-pointer rounded-[24px] glass-antigravity glow-border-luxe p-3.5 transition-all hover:-translate-y-1"
                      >
                        <div className="relative aspect-[3/4] w-full rounded-[18px] overflow-hidden bg-[#FFF0F6] mb-3">
                          <img
                            src={rel.images[0]}
                            alt={rel.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="text-[10px] uppercase tracking-wider text-[#E94F91] font-bold block">
                          {rel.category}
                        </span>
                        <h3 className="text-sm font-bold text-[#241B20] line-clamp-1 mt-0.5 group-hover:text-[#E94F91] transition-colors">
                          {rel.name}
                        </h3>
                        <span className="text-sm font-black text-[#241B20] tabular-nums mt-1 block">
                          Rs. {rel.price.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
