import { PROCESS_STEPS } from '../data/site';

export function ProcessSteps() {
  return (
    <section
      id="process"
      className="px-4 sm:px-6 lg:px-8 py-10 lg:py-14 bg-surface-sand border-y border-sand-border"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col mb-6 lg:mb-8 max-w-2xl">
          <span className="text-[12px] font-bold tracking-wider uppercase text-sage">
            How It Works
          </span>
          <h2 className="text-[24px] sm:text-[30px] font-bold text-text-charcoal mt-1">
            Our 3-Step No-Stress Process
          </h2>
          <p className="text-[14.5px] sm:text-[15.5px] text-text-muted mt-1.5">
            We respect your home and schedule from beginning to end.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          {PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="p-5 rounded-2xl bg-white border border-sand-border shadow-xs flex md:flex-col items-start gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-sage text-white flex items-center justify-center font-bold text-[16px] shrink-0">
                {item.step}
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-text-charcoal mb-1">{item.title}</h3>
                <p className="text-[13.5px] text-text-muted leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
