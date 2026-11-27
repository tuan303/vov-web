import { SITE, type Dictionary, type Lang } from '../content';
import { Icon } from '../icons';

export default function Navbar({ lang, t }: { lang: Lang; t: Dictionary }) {
  const other: Lang = lang === 'en' ? 'vi' : 'en';
  return (
    <nav aria-label={t.nav.label} className="fixed top-0 inset-x-0 z-50 bg-white border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-3">
        <a href={SITE.paths[lang]} className="flex items-center shrink-0" aria-label={t.nav.homeLabel}>
          <img
            src={SITE.images.logo}
            alt={t.nav.logoAlt}
            width={224}
            height={56}
            decoding="async"
            className="h-10 md:h-12 w-auto"
          />
        </a>

        <div className="flex items-center gap-2 sm:gap-3 lg:gap-8">
          <ul className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            {t.nav.items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="relative py-2 hover:text-primary transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-accent after:scale-x-0 after:origin-left after:transition-transform hover:after:scale-x-100"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={SITE.paths[other]}
              hrefLang={other}
              lang={other}
              title={t.nav.switchLabel}
              aria-label={t.nav.switchLabel}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-md border border-line text-sm font-semibold text-slate-700 hover:border-primary hover:text-primary transition-colors"
            >
              <Icon name="language" className="w-4 h-4" />
              {t.nav.switchShort}
            </a>

            <a
              href="#contact"
              className="hidden sm:inline-flex items-center h-10 px-5 rounded-md bg-primary text-white text-sm font-semibold hover:bg-ink transition-colors whitespace-nowrap"
            >
              {t.nav.contact}
            </a>

            {/* Menu cho điện thoại/máy tính bảng: không cần JavaScript (thẻ details) */}
            <details className="group relative lg:hidden" data-menu>
              <summary
                aria-label={t.nav.menu}
                className="list-none [&::-webkit-details-marker]:hidden flex items-center justify-center h-10 w-10 rounded-md border border-line text-primary cursor-pointer hover:border-primary"
              >
                <Icon name="menu" className="w-6 h-6 group-open:hidden" />
                <Icon name="close" className="w-6 h-6 hidden group-open:block" />
              </summary>
              <div className="absolute right-0 top-full mt-3 w-64 rounded-lg border border-line bg-white p-2 shadow-xl">
                <ul className="text-base font-medium text-slate-700">
                  {t.nav.items.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="block rounded-md px-4 py-3 hover:bg-paper hover:text-primary">
                        {item.label}
                      </a>
                    </li>
                  ))}
                  <li className="mt-1 border-t border-line pt-2">
                    <a
                      href="#contact"
                      className="flex items-center justify-center rounded-md bg-primary px-4 py-3 font-semibold text-white hover:bg-ink"
                    >
                      {t.nav.contact}
                    </a>
                  </li>
                </ul>
              </div>
            </details>
          </div>
        </div>
      </div>
    </nav>
  );
}
