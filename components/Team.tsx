import { SITE, type Dictionary } from '../content';
import { Icon } from '../icons';
import SectionHeader from './SectionHeader';

export default function Team({ t }: { t: Dictionary }) {
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 bg-paper scroll-mt-24" id="management" aria-labelledby="management-title">
      <div className="max-w-7xl mx-auto">
        <SectionHeader id="management-title" eyebrow={t.team.eyebrow} title={t.team.title} />

        <ul className="mt-12 md:mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {t.team.members.map((m) => (
            <li key={m.role} className="flex flex-col rounded-lg border border-line bg-white p-6">
              <div className="flex items-center gap-4">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-primary font-display text-lg font-semibold text-white"
                  aria-hidden="true"
                >
                  {m.initial}
                </div>
                <h3 className="font-display font-semibold leading-snug text-primary">{m.role}</h3>
              </div>
              <p className="mt-5 flex-1 text-sm leading-relaxed text-slate-600">{m.bio}</p>
              <a
                href={`mailto:${SITE.email}`}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent-ink hover:text-primary"
              >
                <Icon name="mail" className="w-4 h-4" />
                {t.team.contactLabel}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
