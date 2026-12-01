import { BUSINESS, SERVICE_AREA_CITIES } from '../data/site';
import { InstagramIcon } from './Icons';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 bg-white border-t border-sand-border text-center text-text-muted">
      <div className="max-w-6xl mx-auto flex flex-col items-center">
        <div className="w-full max-w-3xl mx-auto pb-6 mb-6 border-b border-sand-border/80">
          <p className="text-[11.5px] font-bold tracking-wider uppercase text-sage mb-2">
            Proudly Serving Orange County
          </p>
          <p className="text-[12.5px] text-text-muted leading-relaxed">
            {SERVICE_AREA_CITIES.map((city, index) => (
              <span key={city}>
                <span className="text-text-charcoal font-medium">{city}</span>
                {index < SERVICE_AREA_CITIES.length - 1 && (
                  <span className="mx-2 text-sand-border" aria-hidden="true">
                    &bull;
                  </span>
                )}
              </span>
            ))}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 font-bold text-text-charcoal mb-1.5 text-[16px]">
          <span className="material-symbols-outlined text-sage text-[20px]">format_paint</span>
          <span>
            {BUSINESS.companyName} with {BUSINESS.ownerFirstName}
          </span>
        </div>

        <p className="text-[12.5px] max-w-md mx-auto leading-relaxed mb-4">
          Dependable craftsmanship, friendly communication, and spotless homes. Owned and operated by{' '}
          {BUSINESS.ownerName}.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-text-charcoal mb-4">
          <a href={BUSINESS.phoneTel} className="hover:text-sage transition-colors">
            Call {BUSINESS.phoneDisplay}
          </a>
          <a href={BUSINESS.phoneSms} className="hover:text-sage transition-colors">
            Text for Quote
          </a>
          <a href={BUSINESS.emailMailto} className="hover:text-sage transition-colors">
            {BUSINESS.email}
          </a>
          <a href={BUSINESS.vcardUrl} className="hover:text-sage transition-colors">
            Save Contact (.vcf)
          </a>
          <a
            href={BUSINESS.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-sage transition-colors"
          >
            <InstagramIcon className="w-3.5 h-3.5" />
            <span>{BUSINESS.instagramHandle}</span>
          </a>
        </div>

        <div className="text-[11.5px] text-text-muted">
          &copy; {year} {BUSINESS.companyName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
