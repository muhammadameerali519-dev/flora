import React, { useState } from 'react';
import { MessageCircle, Mail, Phone, Instagram, Send, CheckCircle2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { AntiGravityReveal, AntiGravityTiltCard, MagneticWrapper } from './AntiGravityPrimitives';

const TikTokIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.33 6.33 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V9.8a8.28 8.28 0 0 0 4.77 1.48V7.83a4.85 4.85 0 0 1-1-.45z" />
  </svg>
);

export const ContactSection: React.FC = () => {
  const { addInquiry, showToast } = useShop();

  const [formData, setFormData] = useState(() => {
    const defaults = {
      name: '',
      phone: '',
      email: '',
      message: '',
    };
    try {
      const saved = localStorage.getItem('flora_luxe_customer_profile_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          name: parsed.fullName || parsed.name || '',
          phone: parsed.phone || '',
          email: parsed.email || '',
          message: '',
        };
      }
    } catch {}
    return defaults;
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      await addInquiry({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        message: formData.message,
      });
      try {
        const prevRaw = localStorage.getItem('flora_luxe_customer_profile_v2');
        const prev = prevRaw ? JSON.parse(prevRaw) : {};
        localStorage.setItem(
          'flora_luxe_customer_profile_v2',
          JSON.stringify({
            ...prev,
            fullName: formData.name || prev.fullName,
            phone: formData.phone || prev.phone,
            email: formData.email || prev.email,
          })
        );
      } catch {}
      setSubmitted(true);
      showToast('Inquiry Sent', 'Your message has been delivered to our concierge');
    } catch {
      setSubmitError('Unable to send your inquiry right now. Please double-check your entries or use WhatsApp.');
      showToast('Submission Failed', 'Please verify your details and try again');
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappDirectUrl = `https://wa.me/923264238154?text=${encodeURIComponent(
    formData.name
      ? `Hello FLORA LUXE, my name is ${formData.name}. ${formData.message || 'I would like to inquire about your collections.'}`
      : 'Hello FLORA LUXE Concierge, I would like to inquire about your collections.'
  )}`;

  return (
    <section id="contact" className="py-24 bg-transparent relative border-t border-[#F1D6E2]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <AntiGravityReveal className="text-center max-w-xl mx-auto mb-16">
          <span className="inline-block px-4 py-1 rounded-full bg-[#FFF0F6] border border-[#F8C9DC] text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#E94F91] mb-3">
            CONCIERGE & INQUIRIES
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#241B20] tracking-[-0.03em] uppercase">
            LET'S CONNECT
          </h2>
          <div className="w-20 h-[3px] bg-gradient-to-r from-[#F8C9DC] via-[#E94F91] to-[#F8C9DC] mx-auto mt-4 rounded-full shadow-[0_0_12px_rgba(233,79,145,0.45)]" />
          <p className="mt-4 text-sm text-[#806F77] font-medium">
            Our private client concierge is ready to assist with sizing, bespoke styling, or order guidance.
          </p>
        </AntiGravityReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Direct Channels & WhatsApp Card */}
          <AntiGravityReveal delay={0.08} className="lg:col-span-5 space-y-6">
            <AntiGravityTiltCard
              maxTilt={5}
              className="p-8 rounded-[28px] glass-antigravity glow-border-luxe pink-glow relative overflow-hidden"
            >
              <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#E94F91]/15 blur-3xl pointer-events-none animate-aura-breathe" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 border border-[#F1D6E2] text-[#25D366] text-[11px] tracking-wider uppercase font-bold mb-4 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse shadow-[0_0_8px_#25D366]" />
                  Instant Direct WhatsApp
                </div>

                <h3 className="text-2xl font-black text-[#241B20] tracking-tight mb-2">
                  Immediate Concierge
                </h3>

                <p className="text-xs sm:text-sm text-[#806F77] font-medium mb-6">
                  Chat directly with our styling advisors for immediate stock availability and bespoke orders.
                </p>

                <div className="text-base font-black text-[#241B20] tracking-wider mb-6 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#E94F91]" />
                  <span>+92 326 4238154</span>
                </div>

                <MagneticWrapper className="w-full" strength={0.18}>
                  <a
                    href="https://wa.me/923264238154?text=Hi%20FLORA%20LUXE,%20I%20would%20like%20to%20connect%20with%20your%20concierge."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 w-full py-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold tracking-[0.18em] uppercase shadow-[0_10px_28px_rgba(37,211,102,0.38)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>CHAT ON WHATSAPP</span>
                  </a>
                </MagneticWrapper>
              </div>
            </AntiGravityTiltCard>

            {/* Official Channels Card */}
            <div className="p-8 rounded-[28px] glass-antigravity glow-border-luxe space-y-5">
              <h4 className="text-xs font-black tracking-[0.2em] uppercase text-[#241B20] pb-3 border-b border-[#F1D6E2]">
                OFFICIAL CHANNELS
              </h4>

              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-[#806F77] font-medium flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-[#E94F91]" />
                  Instagram
                </span>
                <a
                  href="https://instagram.com/flora.luxe44"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#241B20] hover:text-[#E94F91] transition-colors"
                >
                  @flora.luxe44
                </a>
              </div>

              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-[#806F77] font-medium flex items-center gap-2">
                  <TikTokIcon className="w-4 h-4 text-[#241B20]" />
                  TikTok
                </span>
                <a
                  href="https://www.tiktok.com/@flora.luxe44"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#241B20] hover:text-[#E94F91] transition-colors"
                >
                  @flora.luxe44
                </a>
              </div>

              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-[#806F77] font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#E94F91]" />
                  Executive Office
                </span>
                <span className="font-bold text-[#241B20]">
                  CEO Noor Bajwa Office
                </span>
              </div>
            </div>
          </AntiGravityReveal>

          {/* Right Column: Contact Inquiry Form */}
          <AntiGravityReveal delay={0.14} className="lg:col-span-7">
            <div className="p-8 sm:p-10 rounded-[28px] glass-antigravity glow-border-luxe pink-glow">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-[#FFF0F6] border border-[#F1D6E2] flex items-center justify-center mx-auto mb-4 text-[#E94F91] animate-levitate-gentle">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-[#241B20] mb-2 uppercase tracking-wide">
                    Thank You, {formData.name || 'Valued Guest'}
                  </h3>
                  <p className="text-sm text-[#806F77] max-w-sm mx-auto mb-6">
                    Your inquiry has been relayed to our concierge team. We will review your message and reply promptly.
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center gap-3">
                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3.5 rounded-2xl bg-[#25D366] text-white text-xs font-bold tracking-wider uppercase inline-flex items-center justify-center gap-2 shadow-md"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Forward to WhatsApp Now
                    </a>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({ name: '', phone: '', email: '', message: '' });
                      }}
                      className="px-6 py-3.5 rounded-2xl bg-[#FFF0F6] text-[#E94F91] text-xs font-bold tracking-wider uppercase"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-black text-[#241B20] mb-1 uppercase tracking-tight">
                      Maison Inquiry
                    </h3>
                    <p className="text-xs text-[#806F77] font-medium">
                      Please provide your details below and our team will be in touch.
                    </p>
                  </div>

                  {submitError && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#241B20] mb-2">
                        Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Sophia Montgomery"
                        className="w-full px-4 py-3.5 rounded-2xl border border-[#F1D6E2] bg-white/80 text-xs text-[#241B20] focus:outline-none focus:border-[#E94F91] focus:ring-2 focus:ring-[#E94F91]/20 transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#241B20] mb-2">
                        Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+92 300 0000000"
                        className="w-full px-4 py-3.5 rounded-2xl border border-[#F1D6E2] bg-white/80 text-xs text-[#241B20] focus:outline-none focus:border-[#E94F91] focus:ring-2 focus:ring-[#E94F91]/20 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#241B20] mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="sophia@example.com"
                      className="w-full px-4 py-3.5 rounded-2xl border border-[#F1D6E2] bg-white/80 text-xs text-[#241B20] focus:outline-none focus:border-[#E94F91] focus:ring-2 focus:ring-[#E94F91]/20 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#241B20] mb-2">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us about the pieces you are interested in or bespoke requirements..."
                      className="w-full px-4 py-3.5 rounded-2xl border border-[#F1D6E2] bg-white/80 text-xs text-[#241B20] focus:outline-none focus:border-[#E94F91] focus:ring-2 focus:ring-[#E94F91]/20 transition-all resize-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                    <MagneticWrapper className="flex-1" strength={0.18}>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="group relative w-full py-4 rounded-2xl bg-gradient-to-r from-[#E94F91] to-[#C93673] text-white text-xs font-bold tracking-[0.2em] uppercase shadow-[0_10px_28px_rgba(233,79,145,0.4)] hover:shadow-[0_14px_34px_rgba(233,79,145,0.55)] transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 overflow-hidden"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-[-18deg] animate-button-shine pointer-events-none"
                        />
                        {isSubmitting ? (
                          <span className="relative z-10">TRANSMITTING INQUIRY...</span>
                        ) : (
                          <>
                            <Send className="relative z-10 w-3.5 h-3.5" />
                            <span className="relative z-10">SEND MESSAGE</span>
                          </>
                        )}
                      </button>
                    </MagneticWrapper>

                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-4 rounded-2xl glass-antigravity text-[#241B20] hover:text-[#E94F91] text-xs font-bold tracking-[0.16em] uppercase text-center transition-colors"
                    >
                      CHAT ON WHATSAPP
                    </a>
                  </div>
                </form>
              )}
            </div>
          </AntiGravityReveal>
        </div>
      </div>
    </section>
  );
};
