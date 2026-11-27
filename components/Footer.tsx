import { SITE, type Dictionary, type Lang } from '../content';

const heading = 'text-xs font-semibold uppercase tracking-[0.16em] text-slate-500';
const link = 'hover:text-primary hover:underline underline-offset-2';

export default function Footer({ lang, t }: { lang: Lang; t: Dictionary }) {
  return (
    <footer className="bg-paper border-t border-line px-4 sm:px-6 pt-14 md:pt-16 pb-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <a href={SITE.paths[lang]} aria-label={t.nav.homeLabel} className="inline-block">
              <img
                src={SITE.images.logo}
                alt={t.nav.logoAlt}
                width={416}
                height={104}
                loading="lazy"
                decoding="async"
                className="h-16 w-auto"
              />
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-600">{t.footer.about}</p>
          </div>

          <div className="lg:col-span-3">
            <h2 className={heading}>{t.footer.companyTitle}</h2>
            <p className="mt-4 text-sm font-semibold text-slate-800">{SITE.legalName}</p>
            <p className="mt-2 text-sm text-slate-600">
              {t.contact.taxLabel}: {SITE.taxId}
            </p>
            <p className="mt-2 text-sm text-slate-600">{SITE.address[lang]}</p>
          </div>

          <div className="lg:col-span-3">
            <h2 className={heading}>{t.footer.contactTitle}</h2>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>
                <a href={`mailto:${SITE.email}`} className={link}>
                  {SITE.email}
                </a>
              </li>
              <li>
                <a href={`tel:${SITE.phoneE164}`} className={link}>
                  {SITE.phoneDisplay[lang]}
                </a>
              </li>
              {SITE.websites.map((site) => (
                <li key={site.url}>
                  <a href={site.url} className={link}>
                    {site.label}
                  </a>{' '}
                  <span className="text-slate-400">({site.note[lang]})</span>
                </li>
              ))}
            </ul>
          </div>

          <nav className="lg:col-span-2" aria-label={t.footer.exploreTitle}>
            <h2 className={heading}>{t.footer.exploreTitle}</h2>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              {t.nav.items.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className={link}>
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#contact" className={link}>
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>{t.footer.rights}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 font-semibold uppercase tracking-[0.14em]">
            {t.footer.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
