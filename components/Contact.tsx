import { SITE, type Dictionary, type Lang } from '../content';
import { Icon } from '../icons';

const inputClass =
  'w-full bg-white/5 border border-white/20 rounded-md p-4 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-accent focus:border-accent outline-none';
const labelClass = 'block text-xs font-bold uppercase text-slate-300 mb-2';
const chipClass =
  'rounded-full border border-white/25 px-2.5 py-0.5 text-xs font-bold text-slate-200 hover:bg-white/10 hover:text-white transition-colors';
/** Ảnh mã bảo mật do máy chủ tự sinh (api/sendInquiry.ts), mỗi lần tải là một mã mới */
const CAPTCHA_SRC = '/api/sendInquiry?captcha=1';

export default function Contact({ lang, t }: { lang: Lang; t: Dictionary }) {
  const f = t.contact.form;
  const mapQuery = encodeURIComponent(SITE.mapQuery);
  const mapEmbed = `https://www.google.com/maps?q=${mapQuery}&hl=${lang}&z=16&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 bg-white scroll-mt-24" id="contact" aria-labelledby="contact-title">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-lg p-5 sm:p-10 lg:p-16 text-white relative overflow-hidden bg-primary">
          <div className="absolute inset-0 bg-blueprint opacity-60" aria-hidden="true"></div>
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-accent/20 blur-[110px]" aria-hidden="true"></div>

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 relative z-10">
            <div>
              <h2 id="contact-title" className="mb-6 font-display font-semibold text-[1.75rem] leading-[1.2] sm:text-4xl tracking-tight">
                {t.contact.title}
              </h2>
              <p className="text-slate-300 mb-10 text-base sm:text-lg">
                <span className="block">{SITE.legalNameUpper}</span>
                <span className="block">
                  {t.contact.taxLabel}: {SITE.taxId}
                </span>
              </p>

              <ul className="space-y-8">
                <li className="flex items-center gap-6">
                  <span className="w-12 h-12 shrink-0 bg-white/10 rounded-md flex items-center justify-center">
                    <Icon name="mail" className="w-6 h-6 text-accent" />
                  </span>
                  <span>
                    <span className="block text-xs text-slate-300 uppercase font-bold">{t.contact.emailLabel}</span>
                    <a href={`mailto:${SITE.email}`} className="font-bold hover:underline break-all">
                      {SITE.email}
                    </a>
                  </span>
                </li>
                <li className="flex items-center gap-6">
                  <span className="w-12 h-12 shrink-0 bg-white/10 rounded-md flex items-center justify-center">
                    <Icon name="call" className="w-6 h-6 text-accent" />
                  </span>
                  <span>
                    <span className="block text-xs text-slate-300 uppercase font-bold">{t.contact.phoneLabel}</span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <a href={`tel:${SITE.phoneE164}`} className="font-bold hover:underline">
                        {SITE.phoneDisplay[lang]}
                      </a>
                      <a href={SITE.zalo} target="_blank" rel="noopener noreferrer" className={chipClass}>
                        Zalo
                      </a>
                      <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className={chipClass}>
                        WhatsApp
                      </a>
                    </span>
                  </span>
                </li>
                <li className="flex items-center gap-6">
                  <span className="w-12 h-12 shrink-0 bg-white/10 rounded-md flex items-center justify-center">
                    <Icon name="language" className="w-6 h-6 text-accent" />
                  </span>
                  <span>
                    <span className="block text-xs text-slate-300 uppercase font-bold">{t.contact.websiteLabel}</span>
                    {SITE.websites.map((site) => {
                      const external = site.url !== SITE.origin;
                      return (
                        <span key={site.url} className="block">
                          <a
                            href={site.url}
                            {...(external ? { target: '_blank', rel: 'noopener' } : {})}
                            className="font-bold hover:underline"
                          >
                            {site.label}
                          </a>
                          <span className="text-slate-300"> ({site.note[lang]})</span>
                        </span>
                      );
                    })}
                  </span>
                </li>
                <li className="flex items-center gap-6">
                  <span className="w-12 h-12 shrink-0 bg-white/10 rounded-md flex items-center justify-center">
                    <Icon name="location_on" className="w-6 h-6 text-accent" />
                  </span>
                  <span>
                    <span className="block text-xs text-slate-300 uppercase font-bold">{t.contact.addressLabel}</span>
                    <span className="block font-bold">{SITE.address[lang]}</span>
                    <a
                      href={mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-sm font-semibold text-slate-300 underline underline-offset-2 hover:text-white"
                    >
                      {t.contact.mapOpen} ↗
                    </a>
                  </span>
                </li>
              </ul>

              {/* Bản đồ Google Maps: chỉ tải khi khách cuộn tới gần (không làm chậm trang) */}
              <div className="mt-10 overflow-hidden rounded-lg border border-white/10 bg-white/5">
                <iframe
                  title={t.contact.mapTitle}
                  src={mapEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="block w-full h-64 md:h-72 border-0"
                ></iframe>
              </div>
            </div>

            <form
              id="contact-form"
              method="post"
              action="/api/sendInquiry"
              className="relative space-y-6 bg-white/5 p-4 sm:p-8 rounded-xl border border-white/10"
              data-msg-sending={f.sending}
              data-msg-success={f.success}
              data-msg-error={f.error}
              data-msg-captcha={f.captchaError}
            >
              <input type="hidden" name="lang" value={lang} />
              {/* Ô bẫy chống thư rác: người thật không nhìn thấy nên luôn để trống */}
              <div className="absolute -left-[10000px] w-px h-px overflow-hidden" aria-hidden="true">
                <label htmlFor="hp_field">{f.honeypot}</label>
                <input id="hp_field" type="text" name="hp_field" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="contact-name" className={labelClass}>{f.name}</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={120}
                    autoComplete="name"
                    className={inputClass}
                    placeholder={f.namePlaceholder}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className={labelClass}>{f.email}</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={200}
                    autoComplete="email"
                    className={inputClass}
                    placeholder={f.emailPlaceholder}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-message" className={labelClass}>{f.message}</label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  maxLength={5000}
                  rows={5}
                  className={inputClass + ' h-32'}
                  placeholder={f.messagePlaceholder}
                ></textarea>
              </div>

              {/* Mã bảo mật (security check): chặn máy tự động gửi thư rác, thư lừa đảo */}
              <div>
                <label htmlFor="contact-code" className={labelClass}>{f.captcha}</label>
                <div className="flex items-stretch gap-3 mb-3">
                  <div className="flex-1 min-w-0 flex items-center justify-center h-[70px] rounded-md bg-[#eef0f2] overflow-hidden">
                    <img
                      data-captcha-image
                      src={CAPTCHA_SRC}
                      alt={f.captchaAlt}
                      width={220}
                      height={70}
                      loading="lazy"
                      decoding="async"
                      className="h-[70px] w-auto max-w-full"
                    />
                  </div>
                  <button
                    type="button"
                    data-captcha-refresh
                    title={f.captchaRefresh}
                    aria-label={f.captchaRefresh}
                    className="hidden shrink-0 w-12 items-center justify-center rounded-md border border-white/20 bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    <Icon name="refresh" className="w-6 h-6 text-accent" />
                  </button>
                </div>
                <input
                  id="contact-code"
                  name="captcha"
                  type="text"
                  required
                  minLength={6}
                  maxLength={6}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-describedby="contact-code-hint"
                  className={inputClass + ' uppercase tracking-[0.3em] placeholder:normal-case placeholder:tracking-normal'}
                  placeholder={f.captchaPlaceholder}
                />
                <p id="contact-code-hint" className="mt-2 rounded-md bg-white/5 px-3 py-2 text-sm text-slate-300">
                  {f.captchaHint}
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-accent-ink hover:bg-[#0052AB] disabled:opacity-60 disabled:cursor-not-allowed p-4 rounded-md font-bold transition-colors"
              >
                {f.submit}
              </button>

              {/* Thông báo khi gửi bằng JavaScript */}
              <p
                data-status
                role="status"
                aria-live="polite"
                hidden
                className="rounded-md border px-4 py-3 text-sm font-semibold data-[state=success]:border-emerald-400/40 data-[state=success]:bg-emerald-400/10 data-[state=success]:text-emerald-100 data-[state=error]:border-red-400/40 data-[state=error]:bg-red-400/10 data-[state=error]:text-red-100"
              ></p>
              {/* Thông báo khi trình duyệt không chạy JavaScript (máy chủ chuyển về #contact-sent / #contact-failed) */}
              <p
                id="contact-sent"
                className="hidden target:block rounded-md border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-100"
              >
                {f.success}
              </p>
              <p
                id="contact-failed"
                className="hidden target:block rounded-md border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-100"
              >
                {f.error}
              </p>
              <p
                id="contact-badcode"
                className="hidden target:block rounded-md border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-100"
              >
                {f.captchaError}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
