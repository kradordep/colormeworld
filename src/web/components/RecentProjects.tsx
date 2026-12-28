import { useEffect, useState } from 'react';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface PublicProject {
  id: string;
  title: string;
  city: string;
  serviceType: string;
  description: string;
  beforeImageUrl: string | null;
  afterImageUrl: string;
  beforeAlt: string | null;
  afterAlt: string;
  featured: boolean;
}

export function RecentProjects() {
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/projects')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; projects?: PublicProject[] } | null) => {
        if (cancelled) return;
        if (data?.ok && Array.isArray(data.projects)) {
          setProjects(data.projects);
        }
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loaded || projects.length === 0) {
    return null;
  }

  const gridCols =
    projects.length === 1
      ? 'grid-cols-1 max-w-2xl'
      : projects.length === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="projects"
      className="px-4 sm:px-6 lg:px-8 py-10 lg:py-14 bg-surface border-t border-sand-border/60"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 lg:mb-8">
          <div className="max-w-2xl">
            <span className="text-[12px] font-bold tracking-wider uppercase text-sage">
              Recent Work
            </span>
            <h2 className="text-[24px] sm:text-[30px] font-bold text-text-charcoal mt-1">
              Recent Orange County Projects
            </h2>
            <p className="text-[14.5px] sm:text-[15.5px] text-text-muted mt-1.5">
              Real transformations painted by Antonio. Slide left and right on Before and After
              photos to inspect every detail.
            </p>
          </div>
        </div>

        <div className={`grid ${gridCols} gap-5 lg:gap-6`}>
          {projects.map((project) => (
            <article
              key={project.id}
              className="rounded-2xl bg-surface-sand border border-sand-border shadow-xs overflow-hidden flex flex-col hover:border-sage/35 transition-colors"
            >
              {project.beforeImageUrl ? (
                <BeforeAfterSlider
                  beforeUrl={project.beforeImageUrl}
                  afterUrl={project.afterImageUrl}
                  beforeAlt={project.beforeAlt || `${project.title} before painting`}
                  afterAlt={project.afterAlt}
                />
              ) : (
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-surface-nested">
                  <img
                    src={project.afterImageUrl}
                    alt={project.afterAlt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sage-light text-sage text-[11px] font-semibold">
                      <span className="material-symbols-outlined text-[13px]">location_on</span>
                      {project.city}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-sand-border text-text-muted text-[11px] font-semibold">
                      {project.serviceType}
                    </span>
                  </div>

                  <h3 className="text-[17px] font-bold text-text-charcoal leading-snug mb-1.5">
                    {project.title}
                  </h3>
                  <p className="text-[13.5px] text-text-muted leading-relaxed">
                    {project.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
