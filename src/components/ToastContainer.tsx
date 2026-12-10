import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Check } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { LUXE_EASE } from './AntiGravityPrimitives';

export const ToastContainer: React.FC = () => {
  const { toasts } = useShop();

  return (
    <aside aria-label="Notifications" className="fixed top-24 right-4 z-50 flex flex-col gap-2.5 pointer-events-none max-w-sm w-full">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.94 }}
            transition={{ duration: 0.3, ease: LUXE_EASE }}
            className="pointer-events-auto glass-antigravity glow-border-luxe pink-glow rounded-2xl p-4 flex items-start gap-3"
          >
            <div className="w-7 h-7 rounded-xl bg-[#FFF0F6] border border-[#F8C9DC] flex items-center justify-center text-[#E94F91] shrink-0 mt-0.5">
              <Check className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#241B20]">
                {toast.message}
              </h4>
              {toast.subtext && (
                <p className="text-[11px] text-[#806F77] mt-0.5 font-normal truncate">
                  {toast.subtext}
                </p>
              )}
            </div>
            <Sparkles className="w-3.5 h-3.5 text-[#E94F91] shrink-0 animate-pulse" />
          </motion.div>
        ))}
      </AnimatePresence>
    </aside>
  );
};
