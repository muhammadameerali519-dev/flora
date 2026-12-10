import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { COLLECTIONS } from '../data/products';
import { useShop } from '../context/ShopContext';
import { AntiGravityReveal, AntiGravityTiltCard } from './AntiGravityPrimitives';

export const FeaturedCollections: React.FC = () => {
  const { navigateToShopCategory, products } = useShop();

  const getCollectionCount = (category: string) => {
    if (category === 'New Arrivals') {
      return products.filter((p) => p.isNewArrival).length;
    }
    return products.filter((p) => p.category === category).length;
  };

  return (
    <section id="collections" className="py-24 bg-transparent relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <AntiGravityReveal className="text-center max-w-xl mx-auto mb-16">
          <span className="inline-block px-4 py-1 rounded-full bg-[#FFF0F6] border border-[#F8C9DC] text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#E94F91] mb-3">
            CURATED CHAPTERS
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#241B20] tracking-[-0.03em] uppercase">
            EXPLORE THE COLLECTION
          </h2>
          <div className="w-20 h-[3px] bg-gradient-to-r from-[#F8C9DC] via-[#E94F91] to-[#F8C9DC] mx-auto mt-4 rounded-full shadow-[0_0_12px_rgba(233,79,145,0.45)]" />
        </AntiGravityReveal>

        {/* 4 3D Anti-Gravity Collection Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {COLLECTIONS.map((col, idx) => (
            <AntiGravityReveal key={col.id} delay={idx * 0.08}>
              <AntiGravityTiltCard
                onClick={() => navigateToShopCategory(col.category)}
                maxTilt={5.5}
                className="group relative rounded-[28px] overflow-hidden glass-antigravity glow-border-luxe cursor-pointer"
              >
                {/* Image Container with Zoom */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFF0F6]">
                  <img
                    src={col.image}
                    alt={col.title}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />

                  {/* Gradient Scrim for Contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent transition-opacity duration-300" />
                  <div className="absolute inset-0 bg-[#E94F91]/15 opacity-0 group-hover:opacity-100 transition-opacity duration-500 mix-blend-color" />
                </div>

                {/* Text & Action Overlay */}
                <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-end text-white">
                  <span className="inline-block w-fit px-3 py-1 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-[10px] font-bold tracking-[0.2em] uppercase text-[#FDE7F1] mb-2.5">
                    CATEGORY · {getCollectionCount(col.category)} PIECES
                  </span>

                  <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase mb-2 drop-shadow-sm">
                    {col.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-white/90 font-medium max-w-sm mb-6 leading-relaxed">
                    {col.tagline}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase py-2.5 px-6 rounded-2xl bg-white/95 text-[#241B20] group-hover:bg-gradient-to-r group-hover:from-[#E94F91] group-hover:to-[#C93673] group-hover:text-white shadow-[0_8px_24px_rgba(0,0,0,0.2)] transition-all duration-300 group-hover:-translate-y-1">
                      EXPLORE
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </AntiGravityTiltCard>
            </AntiGravityReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
