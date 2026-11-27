import { SITE, STANDARDS, type Dictionary } from '../content';
import { Icon } from '../icons';
import Picture, { heroPicture } from './Picture';
import { Eyebrow } from './SectionHeader';

/**
 * Phần đầu trang: nền xanh đậm có lưới bản vẽ kỹ thuật, tiêu đề + 2 nút ngay màn hình đầu tiên,
 * ảnh banner đặt trong khung như một màn hình hệ thống, nửa dưới tràn xuống dải logo đối tác.
 */
export default function Hero({ t }: { t: Dictionary }) {
  return (
    <header className="relative bg-ink text-white pt-16 md:pt-20">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-blueprint fade-down"></div>
        <div className="absolute -top-48 -right-40 h-[38rem] w-[38rem] rounded-full bg-accent/25 blur-[120px]"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 md:pt-24">
        <div className="max-w-4xl">
          <p>
            <Eyebrow tone="dark">{t.hero.eyebrow}</Eyebrow>
          </p>
          <h1 className="mt-5 font-display font-semibold text-[2rem] leading-[1.15] sm:text-5xl sm:leading-[1.1] lg:text-6xl lg:leading-[1.06] tracking-tight text-balance">
            {t.hero.title}
          </h1>
          <p className="mt-6 max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-blue-100/85">{t.hero.lead}</p>

          <div className="mt-9 flex flex-col sm:flex-row gap-3 sm:gap-4">
            <a
              href="#services"
              className="group inline-flex items-center justify-center gap-2 h-12 px-6 rounded-md bg-accent-ink hover:bg-[#0052AB] font-semibold transition-colors"
            >
              {t.hero.ctaServices}
              <Icon name="arrow_forward" className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#projects"
              className="inline-flex items-center justify-center h-12 px-6 rounded-md border border-white/30 hover:border-white/60 hover:bg-white/10 font-semibold transition-colors"
            >
              {t.hero.ctaProjects}
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="font-semibold text-white/90">{t.hero.standardsLabel}</span>
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-blue-100/70">
              {STANDARDS.map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  {i > 0 && <span className="h-1 w-1 rounded-full bg-signal/60" aria-hidden="true"></span>}
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mt-12 md:mt-16 -mb-16 sm:-mb-28 lg:-mb-40 overflow-hidden rounded-lg ring-1 ring-white/15 shadow-[0_40px_90px_-30px_rgba(0,20,45,0.75)]">
          <Picture
            {...heroPicture}
            fallbackExt="jpg"
            alt={t.hero.imageAlt}
            width={SITE.images.heroWidth}
            height={SITE.images.heroHeight}
            className="block w-full h-auto"
            priority
          />
        </div>
      </div>
    </header>
  );
}
