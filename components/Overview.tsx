import type { Dictionary } from '../content';
import SectionHeader from './SectionHeader';

export default function Overview({ t }: { t: Dictionary }) {
  const o = t.overview;
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 bg-white scroll-mt-24" id="overview" aria-labelledby="overview-title">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-7">
          <SectionHeader id="overview-title" eyebrow={o.eyebrow} title={o.title} />
          <div className="mt-8 space-y-5 text-base sm:text-lg leading-relaxed text-slate-600">
            {o.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <blockquote className="mt-10 border-l-2 border-accent pl-6">
            <p className="font-display font-semibold text-xl sm:text-2xl leading-snug text-primary">“{o.quote}”</p>
          </blockquote>
        </div>

        {/* Thẻ thông tin doanh nghiệp (thay cho các ô biểu tượng không có chữ) */}
        <aside className="lg:col-span-5" aria-labelledby="profile-title">
          <div className="rounded-lg border border-line bg-paper p-6 sm:p-8">
            <h3 id="profile-title" className="font-display font-semibold text-lg text-primary">
              {o.profileTitle}
            </h3>
            <dl className="mt-4 divide-y divide-line">
              {o.facts.map((item) => (
                <div key={item.label} className="grid grid-cols-[6.5rem_1fr] gap-4 py-4">
                  <dt className="pt-0.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</dt>
                  <dd className="font-semibold text-slate-800">{item.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">{o.focusLabel}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {o.focus.map((f) => (
                <li key={f} className="rounded-md border border-line bg-white px-3 py-1.5 text-sm font-medium text-primary">
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
