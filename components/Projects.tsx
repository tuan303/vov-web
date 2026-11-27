import type { Dictionary } from '../content';
import SectionHeader from './SectionHeader';

export default function Projects({ t }: { t: Dictionary }) {
  const p = t.projects;
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 bg-white scroll-mt-24" id="projects" aria-labelledby="projects-title">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-6 lg:items-end">
          <div className="lg:col-span-7">
            <SectionHeader id="projects-title" eyebrow={p.eyebrow} title={p.title} />
          </div>
          <p className="lg:col-span-5 text-base sm:text-lg leading-relaxed text-slate-600">{p.intro}</p>
        </div>

        <div className="mt-12 md:mt-16 grid lg:grid-cols-2 gap-5 md:gap-6">
          {p.items.map((project) => (
            <article
              key={project.name}
              className="group flex flex-col rounded-lg border border-line bg-white p-6 sm:p-8 transition duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_24px_48px_-28px_rgba(0,59,92,0.45)]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink">{project.category}</p>
              <h3 className="mt-3 font-display text-xl sm:text-2xl font-semibold leading-snug text-primary">{project.name}</h3>
              <dl className="mt-6 grid gap-x-4 gap-y-2 border-t border-line pt-6 text-sm sm:grid-cols-[6.5rem_1fr]">
                <dt className="pt-0.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{p.clientLabel}</dt>
                <dd className="font-semibold text-slate-800">{project.client}</dd>
                <dt className="pt-0.5 mt-2 sm:mt-0 text-xs font-semibold uppercase tracking-wide text-slate-500">{p.scopeLabel}</dt>
                <dd className="leading-relaxed text-slate-600">{project.scope}</dd>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
