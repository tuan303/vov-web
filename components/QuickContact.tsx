import { SITE, type Dictionary } from '../content';
import { Icon } from '../icons';

/** Nhãn hiện bên trái nút khi rê chuột / chọn bằng bàn phím (máy tính) */
const tip =
  'pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100';
const button =
  'group relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full text-white shadow-lg ring-2 ring-white transition-transform hover:scale-110 focus-visible:scale-110 focus-visible:outline-none focus-visible:ring-4';

/** Cụm nút liên hệ nổi, cố định ở góc dưới bên phải: Gọi điện, Zalo (số 0904 575 302), Email. Không cần JavaScript. */
export default function QuickContact({ t }: { t: Dictionary }) {
  const q = t.quickContact;
  return (
    <nav aria-label={q.label} className="fixed bottom-5 right-4 sm:right-5 z-40 print:hidden">
      <ul className="flex flex-col items-center gap-3">
        <li>
          <a href={`tel:${SITE.phoneE164}`} aria-label={q.call} className={`${button} bg-[#E53935]`}>
            <span className="absolute inset-0 rounded-full bg-[#E53935]/60 motion-safe:animate-ping" aria-hidden="true"></span>
            <Icon name="call" className="relative w-6 h-6 sm:w-7 sm:h-7" />
            <span className={tip} aria-hidden="true">{q.call}</span>
          </a>
        </li>
        <li>
          <a
            href={SITE.zalo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={q.zalo}
            className={`${button} bg-[#0068FF]`}
          >
            <span className="text-[13px] sm:text-[15px] font-black tracking-tight" aria-hidden="true">Zalo</span>
            <span className={tip} aria-hidden="true">{q.zalo}</span>
          </a>
        </li>
        <li>
          <a href={`mailto:${SITE.email}`} aria-label={q.email} className={`${button} bg-[#EA580C]`}>
            <Icon name="mail" className="w-6 h-6 sm:w-7 sm:h-7" />
            <span className={tip} aria-hidden="true">{q.email}</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
