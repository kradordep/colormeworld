import { BUSINESS } from '../data/site';
import { InstagramIcon } from './Icons';

export function Header() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 pt-safe bg-surface/95 backdrop-blur-md border-b border-sand-border/80 shadow-xs">
      <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <a href="#" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-sage flex items-center justify-center text-white shadow-xs group-hover:bg-sage-dark transition-colors">
            <span className="material-symbols-outlined text-[20px]">format_paint</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-[17px] tracking-tight text-text-charcoal leading-tight">
              {BUSINESS.brandMark}
            </span>
            <span className="text-[12px] font-medium text-sage leading-none">
              with {BUSINESS.ownerFirstName}
            </span>
          </div>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 lg:gap-5 text-[14px] font-medium text-text-muted whitespace-nowrap"
        >
          <a href="#meet-antonio" className="hover:text-text-charcoal transition-colors whitespace-nowrap">
            Meet Antonio
          </a>
          <a href="#services" className="hover:text-text-charcoal transition-colors whitespace-nowrap">
            Services
          </a>
          <a href="#process" className="hover:text-text-charcoal transition-colors whitespace-nowrap">
            Process
          </a>
          <a href="#colors" className="hover:text-text-charcoal transition-colors whitespace-nowrap">
            Colors
          </a>
          <a href="#contact-card" className="hover:text-text-charcoal transition-colors whitespace-nowrap">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-2 lg:gap-2.5 shrink-0">
          <a
            href={BUSINESS.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg text-[13px] font-medium text-text-muted hover:text-sage hover:bg-surface-sand transition-colors whitespace-nowrap shrink-0"
            aria-label={`Follow ${BUSINESS.instagramHandle} on Instagram`}
          >
            <InstagramIcon className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">{BUSINESS.instagramHandle}</span>
          </a>

          <a
            href={BUSINESS.phoneTel}
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-lg text-[13px] font-semibold text-sage hover:bg-sage-light transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[17px] shrink-0">call</span>
            <span>{BUSINESS.phoneDisplay}</span>
          </a>

          <a
            href="#estimate"
            className="h-9 sm:h-10 px-3.5 sm:px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-terracotta hover:bg-terracotta-hover text-white text-[13px] sm:text-[14px] font-semibold shadow-xs transition-all active:scale-95 whitespace-nowrap shrink-0"
          >
            <span className="hidden xl:inline">Get a Free Quote</span>
            <span className="xl:hidden">Free Quote</span>
            <span className="material-symbols-outlined text-[16px] shrink-0">arrow_forward</span>
          </a>
        </div>
      </div>
    </header>
  );
}
