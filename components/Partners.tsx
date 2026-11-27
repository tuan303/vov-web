import { VENDORS, type Dictionary } from '../content';

/** Dải logo các hãng công nghệ – đặt ngay sau phần đầu trang (chừa chỗ cho ảnh banner tràn xuống) */
export default function Partners({ t }: { t: Dictionary }) {
  return (
    <section className="bg-white px-4 sm:px-6 pt-28 sm:pt-40 lg:pt-56 pb-14 md:pb-20 border-b border-line" aria-label={t.projects.vendorsTitle}>
      <div className="max-w-7xl mx-auto">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{t.projects.vendorsTitle}</p>
        <ul className="mt-10 grid grid-cols-3 md:grid-cols-6 items-center gap-x-6 gap-y-8 md:gap-x-10">
          {VENDORS.map((v) => (
            <li key={v.name} className="flex items-center justify-center">
              <img
                src={v.url}
                alt={`${v.name} logo`}
                width={128}
                height={40}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`${v.h} w-20 sm:w-24 md:w-28 object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition duration-300`}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
