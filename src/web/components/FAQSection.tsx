import { FAQS } from '../data/site';

export function FAQSection() {
  return (
    <section
      id="faq"
      className="px-4 sm:px-6 lg:px-8 py-10 lg:py-14 bg-surface border-t border-sand-border/60"
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col mb-6 lg:mb-8">
          <span className="text-[12px] font-bold tracking-wider uppercase text-sage">
            Common Questions
          </span>
          <h2 className="text-[24px] sm:text-[30px] font-bold text-text-charcoal mt-1">
            Interior Painting FAQ for Orange County Homes
          </h2>
          <p className="text-[14.5px] sm:text-[15.5px] text-text-muted mt-1.5">
            Straightforward answers on timelines, prep work, paint safety, and local service areas.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {FAQS.map((item, index) => (
            <details
              key={item.question}
              open={index === 0}
              className="group rounded-2xl bg-surface-sand border border-sand-border shadow-xs open:bg-white transition-colors"
            >
              <summary className="list-none cursor-pointer p-4 sm:p-5 flex items-center justify-between gap-4 select-none">
                <h3 className="text-[15px] sm:text-[16px] font-bold text-text-charcoal leading-snug">
                  {item.question}
                </h3>
                <span className="w-8 h-8 rounded-lg bg-white group-open:bg-sage-light border border-sand-border flex items-center justify-center shrink-0 text-sage transition-colors">
                  <span className="material-symbols-outlined text-[20px] transition-transform duration-200 group-open:rotate-180">
                    expand_more
                  </span>
                </span>
              </summary>
              <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 text-[14px] sm:text-[14.5px] text-text-muted leading-relaxed border-t border-sand-border/60 mt-0 pt-3">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
