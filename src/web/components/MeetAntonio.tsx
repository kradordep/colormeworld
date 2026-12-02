import { BUSINESS } from '../data/site';

export function MeetAntonio() {
  return (
    <section
      id="meet-antonio"
      className="px-4 sm:px-6 lg:px-8 py-8 lg:py-12 bg-surface-sand border-y border-sand-border"
    >
      <div className="max-w-4xl mx-auto p-5 sm:p-7 rounded-2xl bg-white border border-sand-border shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/images/antonio-portrait.jpg"
              alt="Antonio Rodriguez, owner and lead painter at Color Me World"
              className="w-16 h-16 rounded-full object-cover object-top border-2 border-sage/30 shrink-0 shadow-xs"
              loading="lazy"
            />
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <h2 className="text-[18px] sm:text-[20px] font-bold text-text-charcoal">
                  Hi, I&apos;m {BUSINESS.ownerFirstName}
                </h2>
                <span className="bg-sage text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                  Owner &amp; Lead
                </span>
              </div>
              <p className="text-[13.5px] text-sage font-medium mt-0.5">
                {BUSINESS.ownerName} • {BUSINESS.ownerTitle} at {BUSINESS.companyName}
              </p>
            </div>
          </div>

          <a
            href={BUSINESS.phoneSms}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-surface-sand border border-sand-border text-[13px] font-semibold text-text-charcoal hover:bg-surface-nested transition-colors self-start sm:self-center"
          >
            <span className="material-symbols-outlined text-[17px] text-sage">sms</span>
            <span>Text {BUSINESS.ownerFirstName} Directly</span>
          </a>
        </div>

        <p className="text-[14.5px] sm:text-[15.5px] text-text-charcoal leading-relaxed mb-5">
          &ldquo;I treat every house like my own home. When you hire {BUSINESS.companyName}, you work
          directly with me clear communication, honest pricing, and meticulous care from the first
          swatch to the final vacuum.&rdquo;
        </p>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-4 border-t border-sand-border/80 text-center">
          <div className="p-3 rounded-xl bg-surface-sand/85">
            <div className="text-[17px] sm:text-[20px] font-bold text-text-charcoal">500+</div>
            <div className="text-[11px] sm:text-[12px] text-text-muted font-medium">
              Homes Painted
            </div>
          </div>
          <div className="p-3 rounded-xl bg-surface-sand/85">
            <div className="text-[17px] sm:text-[20px] font-bold text-amber-600 flex items-center justify-center gap-1">
              <span>5.0</span>
              <span className="material-symbols-outlined text-[15px] material-fill">star</span>
            </div>
            <div className="text-[11px] sm:text-[12px] text-text-muted font-medium">
              Homeowner Rating
            </div>
          </div>
          <div className="p-3 rounded-xl bg-surface-sand/85">
            <div className="text-[17px] sm:text-[20px] font-bold text-sage">100%</div>
            <div className="text-[11px] sm:text-[12px] text-text-muted font-medium">
              Owner on Job
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
