import { STANDARDS, type Dictionary } from '../content';
import { Icon } from '../icons';
import SectionHeader from './SectionHeader';

const card =
  'group relative rounded-lg border border-line bg-white p-6 sm:p-8 transition duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_24px_48px_-28px_rgba(0,59,92,0.45)]';

export default function Services({ t }: { t: Dictionary }) {
  const s = t.services;
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 bg-paper scroll-mt-24" id="services" aria-labelledby="services-title">
      <div className="max-w-7xl mx-auto">
        <SectionHeader id="services-title" eyebrow={s.eyebrow} title={s.title} lead={s.lead} />

        <div className="mt-12 md:mt-16 grid md:grid-cols-2 gap-5 md:gap-6">
          {s.groups.map((service, i) => (
            <article key={service.title} className={card}>
              <span
                className="absolute inset-x-0 top-0 h-0.5 rounded-t-lg bg-accent origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
                aria-hidden="true"
              ></span>
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-accent/10">
                  <Icon name={service.icon} className="w-6 h-6 text-accent-ink" />
                </div>
                <span className="font-display text-sm font-semibold tabular-nums text-slate-400" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <h3 className="mt-6 font-display text-xl font-semibold leading-snug text-primary">{service.title}</h3>
              <ul className="mt-5 space-y-3">
                {service.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-600">
                    <Icon name="check" className="mt-0.5 w-5 h-5 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Năng lực kỹ thuật & tiêu chuẩn */}
        <div className="relative mt-5 md:mt-6 overflow-hidden rounded-lg bg-primary text-white p-6 sm:p-8 lg:p-10">
          <div className="absolute inset-0 bg-blueprint opacity-60" aria-hidden="true"></div>
          <div className="relative grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <h3 className="font-display text-2xl font-semibold leading-snug">{s.complianceTitle}</h3>
              <p className="mt-3 leading-relaxed text-blue-100/80">{s.compliance}</p>
            </div>
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-signal">{s.standardsLabel}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {STANDARDS.map((std) => (
                    <li key={std} className="rounded-md border border-white/20 bg-white/5 px-3 py-1.5 text-sm font-semibold">
                      {std}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-signal">{s.practicesLabel}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {s.tags.map((tag) => (
                    <li key={tag} className="rounded-md bg-white/10 px-3 py-1.5 text-sm font-semibold">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
