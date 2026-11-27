/** Tiêu đề chung cho mọi phần: dòng nhãn nhỏ (có vạch kẻ) + tiêu đề H2 + đoạn dẫn tuỳ chọn */
export function Eyebrow({ children, tone = 'light', center = false }: { children: string; tone?: 'light' | 'dark'; center?: boolean }) {
  const dark = tone === 'dark';
  return (
    <span
      className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] ${center ? 'justify-center' : ''} ${
        dark ? 'text-signal' : 'text-accent-ink'
      }`}
    >
      <span className={`h-px w-8 shrink-0 ${dark ? 'bg-signal' : 'bg-accent'}`} aria-hidden="true"></span>
      {children}
    </span>
  );
}

export default function SectionHeader({
  id,
  eyebrow,
  title,
  lead,
  tone = 'light',
  center = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  tone?: 'light' | 'dark';
  center?: boolean;
}) {
  const dark = tone === 'dark';
  return (
    <div className={`max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      <p>
        <Eyebrow tone={tone} center={center}>{eyebrow}</Eyebrow>
      </p>
      <h2
        id={id}
        className={`mt-4 font-display font-semibold text-[1.75rem] leading-[1.2] sm:text-4xl sm:leading-[1.15] tracking-tight text-balance ${
          dark ? 'text-white' : 'text-primary'
        }`}
      >
        {title}
      </h2>
      {lead && <p className={`mt-5 text-base sm:text-lg leading-relaxed ${dark ? 'text-blue-100/80' : 'text-slate-600'}`}>{lead}</p>}
    </div>
  );
}
