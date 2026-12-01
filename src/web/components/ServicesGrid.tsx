import { SERVICES } from '../data/site';

export function ServicesGrid() {
  return (
    <section id="services" className="px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col mb-6 lg:mb-8 max-w-2xl">
          <span className="text-[12px] font-bold tracking-wider uppercase text-sage">
            What We Do Best
          </span>
          <h2 className="text-[24px] sm:text-[30px] font-bold text-text-charcoal mt-1">
            Honest, High-Quality Services
          </h2>
          <p className="text-[14.5px] sm:text-[15.5px] text-text-muted mt-1.5">
            Dependable craftsmanship designed to protect your investment and brighten your daily
            living.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              className="p-5 rounded-2xl bg-surface-sand border border-sand-border shadow-xs flex flex-col justify-between hover:border-sage/35 transition-colors"
            >
              <div>
                {service.image && (
                  <div className="w-full aspect-[16/9] rounded-xl overflow-hidden mb-4 border border-sand-border bg-white">
                    <img
                      src={service.image.src}
                      alt={service.image.alt}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className="w-9 h-9 rounded-lg bg-sage-light text-sage flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{service.icon}</span>
                  </div>
                  <h3 className="text-[17px] font-bold text-text-charcoal">{service.title}</h3>
                </div>

                <p className="text-[14px] text-text-muted leading-relaxed mb-4">
                  {service.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-text-charcoal">
                {service.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-md bg-white border border-sand-border"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
