import { BUSINESS } from '../data/site';
import { InstagramIcon } from './Icons';

export function Hero() {
  return (
    <section className="px-4 sm:px-6 lg:px-8 pt-6 pb-8 lg:py-14">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        <div className="lg:col-span-6 flex flex-col">
          <div className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 rounded-full bg-sage-light border border-sage/20 mb-4 text-sage">
            <span className="material-symbols-outlined text-[15px] text-amber-500 material-fill">
              star
            </span>
            <span className="text-[12px] font-semibold tracking-tight">
              15+ Years Painting Local Homes • 100% Satisfaction Guaranteed
            </span>
          </div>

          <h1 className="text-[30px] sm:text-[40px] lg:text-[46px] leading-[1.16] font-bold tracking-tight text-text-charcoal mb-3">
            Fresh, Clean Interior Painting You Can Trust.
          </h1>

          <p className="text-[15px] sm:text-[17px] leading-relaxed text-text-muted mb-5 lg:mb-6 font-normal max-w-xl">
            Transform your home without the stress. Expect neat prep work, punctual arrival, and a spotless
            cleanup every single time.
          </p>

          {/* Mobile Hero Photo (shown inline on mobile, moved to right column on lg+) */}
          <div className="lg:hidden relative w-full rounded-2xl overflow-hidden border border-sand-border shadow-xs mb-5 bg-surface-sand">
            <img
              src="/images/hero-living-room.jpg"
              alt="Bright, sunlit, cozy modern family living room freshly painted in a warm creamy white with soft sage green accents"
              className="w-full aspect-[16/10] object-cover"
              loading="eager"
            />
            <div className="px-3.5 py-2.5 bg-surface-sand/95 border-t border-sand-border/80 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-sage shrink-0" />
                <span className="text-[12px] font-medium text-text-charcoal truncate">
                  Residential Interior: Warm Alabaster &amp; Sage Accent
                </span>
              </div>
              <span className="text-[11px] font-semibold text-sage bg-white px-2 py-0.5 rounded-md border border-sand-border shrink-0">
                No Flashing
              </span>
            </div>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            <a
              href="#estimate"
              className="w-full sm:w-auto sm:px-6 h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-terracotta hover:bg-terracotta-hover text-white text-[15px] font-semibold shadow-sm active:scale-[0.99] transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">request_quote</span>
              <span>Request a Free Estimate</span>
            </a>

            <a
              href={BUSINESS.vcardUrl}
              className="w-full sm:w-auto sm:px-5 h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-surface-sand border border-sand-border text-text-charcoal hover:bg-surface-nested text-[14px] font-semibold transition-colors"
            >
              <span className="material-symbols-outlined text-[19px] text-sage">contact_page</span>
              <span>Save Contact (.vcf)</span>
            </a>
          </div>

          {/* Mobile Quick-Action Bar for physical card visitors */}
          <div className="mt-4 grid grid-cols-4 gap-2 sm:hidden">
            <a
              href={BUSINESS.phoneTel}
              className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-surface-sand border border-sand-border text-text-charcoal active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[19px] text-sage">call</span>
              <span className="text-[11px] font-semibold mt-0.5">Call</span>
            </a>
            <a
              href={BUSINESS.phoneSms}
              className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-surface-sand border border-sand-border text-text-charcoal active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[19px] text-sage">sms</span>
              <span className="text-[11px] font-semibold mt-0.5">Text</span>
            </a>
            <a
              href={BUSINESS.vcardUrl}
              className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-surface-sand border border-sand-border text-text-charcoal active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[19px] text-sage">download</span>
              <span className="text-[11px] font-semibold mt-0.5">Save .vcf</span>
            </a>
            <a
              href={BUSINESS.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center py-2.5 px-1 rounded-xl bg-surface-sand border border-sand-border text-text-charcoal active:scale-95 transition-transform"
            >
              <InstagramIcon className="w-[18px] h-[18px] text-sage" />
              <span className="text-[11px] font-semibold mt-0.5">Instagram</span>
            </a>
          </div>

          {/* Trust Ticker Bar */}
          <div className="mt-5 p-3.5 rounded-xl bg-surface-sand border border-sand-border">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-between gap-2.5 text-[12px] font-medium text-text-charcoal">
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sage text-[16px]">check_circle</span>
                Licensed &amp; Insured
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sage text-[16px]">check_circle</span>
                No Mess Guarantee
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sage text-[16px]">check_circle</span>
                Benjamin Moore &amp; SW
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sage text-[16px]">check_circle</span>
                Clear Upfront Pricing
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Hero Photo */}
        <div className="hidden lg:block lg:col-span-6">
          <div className="relative w-full rounded-3xl overflow-hidden border border-sand-border shadow-sm bg-surface-sand">
            <img
              src="/images/hero-living-room.jpg"
              alt="Bright, sunlit, cozy modern family living room freshly painted in a warm creamy white with soft sage green accents"
              className="w-full aspect-[16/10] object-cover"
              loading="eager"
            />
            <div className="px-4 py-3 bg-surface-sand/95 border-t border-sand-border/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sage" />
                <span className="text-[13px] font-medium text-text-charcoal">
                  Residential Interior: Warm Alabaster &amp; Sage Accent
                </span>
              </div>
              <span className="text-[11px] font-semibold text-sage bg-white px-2.5 py-0.5 rounded-md border border-sand-border">
                No Flashing
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
