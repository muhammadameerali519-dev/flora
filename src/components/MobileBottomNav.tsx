import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const MobileBottomNav: React.FC = () => {
  const { setActiveTab } = useShop();

  const handleShopNow = () => {
    setActiveTab('shop');
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <aside
      aria-label="Mobile shopping actions"
      className="md:hidden fixed bottom-2.5 inset-x-3 z-40 glass-antigravity glow-border-luxe pink-glow rounded-[24px] p-2.5"
    >
      <div className="flex items-center gap-2.5">
        {/* SHOP NOW Button */}
        <button
          onClick={handleShopNow}
          className="relative overflow-hidden flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-black tracking-[0.16em] uppercase shadow-[0_6px_18px_rgba(233,79,145,0.38)] flex items-center justify-center gap-1.5 active:scale-95 transition-all"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-[-18deg] animate-button-shine pointer-events-none"
          />
          <span className="relative z-10">SHOP NOW</span>
          <ArrowRight className="relative z-10 w-3.5 h-3.5" />
        </button>

        {/* WHATSAPP Button */}
        <a
          href="https://wa.me/923264238154"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-black tracking-[0.16em] uppercase shadow-[0_6px_18px_rgba(37,211,102,0.35)] flex items-center justify-center gap-1.5 active:scale-95 transition-all"
        >
          <MessageCircle className="w-4 h-4 fill-white" />
          <span>WHATSAPP</span>
        </a>
      </div>
    </aside>
  );
};
