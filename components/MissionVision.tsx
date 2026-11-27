import type { Dictionary } from '../content';
import { Eyebrow } from './SectionHeader';

export default function MissionVision({ t }: { t: Dictionary }) {
  return (
    <section className="relative overflow-hidden bg-primary text-white py-20 md:py-28 px-4 sm:px-6" aria-labelledby="vision-title">
      <div className="absolute inset-0 bg-blueprint opacity-70" aria-hidden="true"></div>

      <div className="relative max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-6">
          <h2 id="vision-title">
            <Eyebrow tone="dark">{t.mission.visionTitle}</Eyebrow>
          </h2>
          <p className="mt-6 font-display font-semibold text-xl sm:text-2xl leading-snug text-balance">{t.mission.vision}</p>
        </div>

        <div className="lg:col-span-6">
          <h2>
            <Eyebrow tone="dark">{t.mission.missionTitle}</Eyebrow>
          </h2>
          <ol className="mt-6 border-y border-white/10 divide-y divide-white/10">
            {t.mission.missions.map((m, i) => (
              <li key={m} className="flex gap-5 py-5">
                <span className="w-6 shrink-0 pt-1 font-display text-sm font-semibold tabular-nums text-signal" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-base sm:text-lg leading-relaxed text-blue-50/90">{m}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
