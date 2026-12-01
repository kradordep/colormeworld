import { BUSINESS } from '../data/site';

export function MobileActionBar() {
  return (
    <nav
      aria-label="Mobile quick actions"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-white/95 backdrop-blur-md border-t border-sand-border shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div className="h-16 px-2.5 flex items-center justify-between gap-1">
        <a
          href={BUSINESS.phoneTel}
          className="flex-1 py-1.5 flex flex-col items-center justify-center text-text-muted hover:text-sage transition-colors"
        >
          <span className="material-symbols-outlined text-[20px] text-sage">call</span>
          <span className="text-[11px] font-semibold text-text-charcoal mt-0.5">Call</span>
        </a>

        <a
          href={BUSINESS.phoneSms}
          className="flex-1 py-1.5 flex flex-col items-center justify-center text-text-muted hover:text-sage transition-colors"
        >
          <span className="material-symbols-outlined text-[20px] text-sage">sms</span>
          <span className="text-[11px] font-semibold text-text-charcoal mt-0.5">Text</span>
        </a>

        <a
          href={BUSINESS.vcardUrl}
          className="flex-1 py-1.5 flex flex-col items-center justify-center text-text-muted hover:text-sage transition-colors"
        >
          <span className="material-symbols-outlined text-[20px] text-sage">contact_page</span>
          <span className="text-[11px] font-semibold text-text-charcoal mt-0.5">Save .vcf</span>
        </a>

        <a
          href="#estimate"
          className="h-10 px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-terracotta hover:bg-terracotta-hover text-white text-[13px] font-bold shadow-xs transition-all active:scale-95 shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]">request_quote</span>
          <span>Free Quote</span>
        </a>
      </div>
    </nav>
  );
}
