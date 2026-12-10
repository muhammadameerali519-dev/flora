import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { LUXE_EASE } from './AntiGravityPrimitives';

export const SearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    setSelectedProduct,
    products,
  } = useShop();

  const [query, setQuery] = useState('');

  const quickSearches = ['Diamond', 'Rose Gold', 'Clutch', 'Silk', 'Lipstick', 'Necklace'];

  const results = query.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase()) ||
          p.description.toLowerCase().includes(query.toLowerCase()) ||
          p.materials.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsSearchOpen(false)}
          className="fixed inset-0 z-50 overflow-y-auto bg-[#241B20]/55 backdrop-blur-md flex items-start justify-center p-4 sm:p-6 md:p-12"
        >
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.32, ease: LUXE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="glass-antigravity glow-border-luxe pink-glow-lg bg-white/95 rounded-[28px] max-w-2xl w-full overflow-hidden mt-8"
          >
            {/* Search Bar Input */}
            <div className="p-4 sm:p-6 border-b border-[#F1D6E2] flex items-center gap-3">
              <Search className="w-5 h-5 text-[#E94F91] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search jewelry, bags, silk scarves, beauty..."
                className="w-full text-sm sm:text-base text-[#241B20] placeholder-[#806F77]/70 focus:outline-none bg-transparent"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="text-xs text-[#806F77] hover:text-[#241B20] px-2 py-1"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="p-2 rounded-2xl text-[#806F77] hover:bg-[#FFF0F6] hover:text-[#241B20] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Suggestion Pills */}
            <div className="px-6 py-3 bg-[#FFF9FC]/80 border-b border-[#F1D6E2]/60 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[10px] uppercase tracking-wider text-[#806F77] font-bold whitespace-nowrap">
                Popular:
              </span>
              {quickSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  className="px-3 py-1 rounded-xl text-xs bg-white border border-[#F1D6E2] text-[#241B20] hover:text-[#E94F91] hover:border-[#E94F91] transition-colors whitespace-nowrap shadow-xs"
                >
                  {term}
                </button>
              ))}
            </div>

            {/* Search Results */}
            <div className="max-h-[60vh] overflow-y-auto p-6">
              {query.trim() === '' ? (
                <div className="text-center py-10">
                  <Sparkles className="w-8 h-8 text-[#E94F91]/60 mx-auto mb-2 animate-levitate-gentle" />
                  <p className="text-xs text-[#806F77] font-medium">
                    Type above to discover timeless creations from the FLORA LUXE catalog.
                  </p>
                </div>
              ) : results.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm font-serif text-[#241B20] mb-1">
                    No matching creations found for &ldquo;{query}&rdquo;
                  </p>
                  <p className="text-xs text-[#806F77]">
                    Try searching for &lsquo;Jewelry&rsquo;, &lsquo;Clutch&rsquo;, or &lsquo;Beauty&rsquo;.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <span className="text-[10px] tracking-wider uppercase text-[#806F77] font-bold block mb-2">
                    {results.length} Creations Found
                  </span>
                  {results.map((product) => (
                    <div
                      key={product.id}
                      onClick={() => {
                        setSelectedProduct(product);
                        setIsSearchOpen(false);
                      }}
                      className="flex items-center gap-4 p-3 rounded-2xl bg-white/85 hover:bg-[#FFF0F6] border border-[#F1D6E2] cursor-pointer transition-all hover:-translate-y-0.5 shadow-xs"
                    >
                      <div className="w-14 h-16 rounded-xl overflow-hidden bg-[#FFF0F6] shrink-0">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1">
                        <span className="text-[10px] uppercase tracking-wider text-[#E94F91] font-bold block">
                          {product.category}
                        </span>
                        <h4 className="text-xs sm:text-sm font-serif font-medium text-[#241B20]">
                          {product.name}
                        </h4>
                        <span className="text-xs text-[#806F77] font-light line-clamp-1">
                          {product.tagline}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs sm:text-sm font-black text-[#241B20] tabular-nums block">
                          Rs. {product.price.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-[#E94F91] font-bold flex items-center gap-0.5 justify-end">
                          View <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
