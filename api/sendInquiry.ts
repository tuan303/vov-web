import type { IncomingMessage, ServerResponse } from 'http';
import https from 'https';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'crypto';

type InquiryPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  lang?: unknown;
  hp_field?: unknown;
  captcha?: unknown;
};

type GraphTokenResponse = {
  access_token?: string;
};

type HttpsResponse = {
  statusCode: number;
  body: string;
};

type RequestWithBody = IncomingMessage & {
  body?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Tên người gửi không được chứa liên kết hay thẻ HTML (tên nằm trong tiêu đề thư → dễ bị dùng để lừa đảo) */
const NAME_FORBIDDEN = /https?:\/\/|www\.|[<>]/i;
const CAPTCHA_ERROR = 'Invalid security code';

const asText = (value: unknown, maxLength: number) =>
  (typeof value === 'string' ? value : '').trim().slice(0, maxLength);

/** Gửi từ trình duyệt không chạy JavaScript (biểu mẫu thường) thì chuyển hướng về trang, kèm thông báo */
const redirectToPage = (res: ServerResponse, lang: string, anchor: string) => {
  res.statusCode = 303;
  res.setHeader('Location', `${lang === 'vi' ? '/vi' : '/'}#${anchor}`);
  res.end();
};

// =============================================================================
// MÃ BẢO MẬT (security check) – chặn máy tự động gửi thư rác / thư lừa đảo
// -----------------------------------------------------------------------------
// - GET /api/sendInquiry?captcha  → ảnh SVG gồm 6 ký tự ngẫu nhiên, vẽ bằng nét
//   (không có chữ trong file, máy không đọc thẳng ra được).
// - Đáp án không lưu ở đâu cả: cookie chỉ chứa hạn dùng + chữ ký HMAC của đáp án.
//   Khi gửi biểu mẫu, máy chủ ký lại đáp án khách nhập và so với chữ ký trong cookie.
// - Mỗi mã chỉ được thử một lần (đúng hay sai đều phải lấy mã mới), hết hạn sau 20 phút.
// - Khoá ký: biến môi trường CAPTCHA_SECRET; nếu chưa đặt thì tự suy ra từ MS_GRAPH_CLIENT_SECRET.
// =============================================================================
const CAPTCHA_COOKIE = 'vov_captcha';
const CAPTCHA_PATH = '/api/sendInquiry';
const CAPTCHA_TTL_MS = 20 * 60 * 1000;
const CAPTCHA_LENGTH = 6;
/** Bỏ I, O, Q vì dễ nhầm với l, 0, D; không phân biệt hoa/thường khi kiểm tra */
const CAPTCHA_LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const CAPTCHA_COLORS = ['#0b8043', '#1565c0', '#7b1fa2', '#00838f', '#ad1457', '#283593', '#2e7d32', '#6a1b9a'];

/** Nét chữ: x từ 0 tới w; y = 0 là đỉnh chữ hoa, 8 là đỉnh chữ thường, 20 là chân chữ, 27 là đuôi chữ (g, j, p, y) */
type Glyph = { w: number; d: string };
const UPPER: Record<string, Glyph> = {
  A: { w: 14, d: 'M0 20 L7 0 L14 20 M2.8 13 L11.2 13' },
  B: { w: 13, d: 'M1 20 L1 0 L7.5 0 C12.5 0 12.5 9.5 7.5 9.5 L1 9.5 M7.5 9.5 C13.5 9.5 13.5 20 7.5 20 L1 20' },
  C: { w: 14, d: 'M13.5 4 C11 -1 1 -1 1 10 C1 21 11 21 13.5 16' },
  D: { w: 14, d: 'M1 0 L1 20 L6 20 C14.5 20 14.5 0 6 0 L1 0' },
  E: { w: 12, d: 'M12 0 L1 0 L1 20 L12 20 M1 10 L9.5 10' },
  F: { w: 12, d: 'M12 0 L1 0 L1 20 M1 10 L9.5 10' },
  G: { w: 14, d: 'M13.5 4 C11 -1 1 -1 1 10 C1 21 12 21 13.5 15 L13.5 11 L8 11' },
  H: { w: 14, d: 'M1 0 L1 20 M13 0 L13 20 M1 10 L13 10' },
  J: { w: 12, d: 'M11 0 L11 14 C11 21 2 21 1 15' },
  K: { w: 13, d: 'M1 0 L1 20 M12.5 0 L1 13 M5.5 8.5 L13 20' },
  L: { w: 11, d: 'M1 0 L1 20 L11 20' },
  M: { w: 16, d: 'M1 20 L1 0 L8 14 L15 0 L15 20' },
  N: { w: 14, d: 'M1 20 L1 0 L13 20 L13 0' },
  P: { w: 13, d: 'M1 20 L1 0 L7.5 0 C13.5 0 13.5 11 7.5 11 L1 11' },
  R: { w: 13, d: 'M1 20 L1 0 L7.5 0 C13.5 0 13.5 11 7.5 11 L1 11 M7 11 L13 20' },
  S: { w: 13, d: 'M12 3.5 C9.5 -1 1 -1 1 5 C1 10.5 12.5 9 12.5 15 C12.5 21 3 21 1 16.5' },
  T: { w: 14, d: 'M0 0 L14 0 M7 0 L7 20' },
  U: { w: 14, d: 'M1 0 L1 13 C1 21.5 13 21.5 13 13 L13 0' },
  V: { w: 14, d: 'M0 0 L7 20 L14 0' },
  W: { w: 18, d: 'M0 0 L4.5 20 L9 5 L13.5 20 L18 0' },
  X: { w: 14, d: 'M1 0 L13 20 M13 0 L1 20' },
  Y: { w: 14, d: 'M0 0 L7 10 L14 0 M7 10 L7 20' },
  Z: { w: 13, d: 'M1 0 L12 0 L1 20 L12 20' },
};
/** Chữ thường (không có l vì dễ nhầm với I) */
const LOWER: Partial<Record<string, Glyph>> = {
  A: { w: 12, d: 'M11 8 L11 20 M11 14 C11 6 1 6 1 14 C1 22 11 22 11 14' },
  B: { w: 12, d: 'M1 0 L1 20 M1 14 C1 6 11 6 11 14 C11 22 1 22 1 14' },
  C: { w: 11, d: 'M10.5 10 C8.5 6.5 1 7 1 14 C1 21 8.5 21.5 10.5 18' },
  D: { w: 12, d: 'M11 0 L11 20 M11 14 C11 6 1 6 1 14 C1 22 11 22 11 14' },
  E: { w: 12, d: 'M1.5 14 L11 14 C11 6.5 1 6.5 1 14 C1 21.5 9 21.5 11 18' },
  F: { w: 10, d: 'M9.5 1.5 C7 -0.5 4 0 4 4 L4 20 M0.5 8.5 L8.5 8.5' },
  G: { w: 12, d: 'M11 8 L11 22 C11 28.5 3 28.5 1.5 25 M11 14 C11 6 1 6 1 14 C1 22 11 22 11 14' },
  H: { w: 12, d: 'M1 0 L1 20 M1 13.5 C1 6.5 11 6.5 11 13.5 L11 20' },
  J: { w: 8, d: 'M6 8 L6 23 C6 27.5 2.5 28 0.5 26 M6 3 L6 3.6' },
  K: { w: 11, d: 'M1 0 L1 20 M10 8 L1 15 M4.5 12.5 L10.5 20' },
  M: { w: 17, d: 'M1 8 L1 20 M1 12.5 C1 6.5 8.5 6.5 8.5 12.5 L8.5 20 M8.5 12.5 C8.5 6.5 16 6.5 16 12.5 L16 20' },
  N: { w: 12, d: 'M1 8 L1 20 M1 13.5 C1 6.5 11 6.5 11 13.5 L11 20' },
  P: { w: 12, d: 'M1 8 L1 27 M1 14 C1 6 11 6 11 14 C11 22 1 22 1 14' },
  R: { w: 9, d: 'M1 8 L1 20 M1 13.5 C2 8.5 5.5 7.5 8.5 8.5' },
  S: { w: 11, d: 'M10 9.5 C8 7 1 7 1 11 C1 14.5 10.5 13 10.5 16.5 C10.5 21.5 2.5 21.5 0.5 18.5' },
  T: { w: 10, d: 'M4 2.5 L4 17 C4 20.5 7 21 9.5 19.5 M0.5 8.5 L9 8.5' },
  U: { w: 12, d: 'M1 8 L1 14.5 C1 21.5 11 21.5 11 14.5 M11 8 L11 20' },
  V: { w: 12, d: 'M0 8 L6 20 L12 8' },
  W: { w: 16, d: 'M0 8 L3.5 20 L8 10 L12.5 20 L16 8' },
  X: { w: 11, d: 'M1 8 L10 20 M10 8 L1 20' },
  Y: { w: 12, d: 'M0 8 L6 20 M12 8 L4.5 24.5 C3.5 27 1.5 27.5 0 26.5' },
  Z: { w: 11, d: 'M1 8 L10 8 L1 20 L10 20' },
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const fmt = (n: number) => n.toFixed(1);

/** Đặt một chữ vào ảnh: nghiêng, xoay, phóng to và rung nhẹ từng điểm → mỗi lần vẽ ra một hình khác */
const placeGlyph = (glyph: Glyph, left: number, baseline: number, scale: number) => {
  const angle = rand(-0.25, 0.25);
  const skew = rand(-0.35, 0.1);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const cx = glyph.w / 2;
  return glyph.d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, a: string, b: string) => {
    const px = Number(a) + rand(-0.45, 0.45);
    const py = Number(b) + rand(-0.45, 0.45);
    const sx = px - cx + skew * (py - 20);
    const sy = py - 14;
    const rx = sx * cos - sy * sin + cx;
    const ry = sx * sin + sy * cos + 14;
    return `${fmt(left + rx * scale)} ${fmt(baseline + (ry - 20) * scale)}`;
  });
};

const renderCaptchaSvg = (code: string) => {
  const W = 220;
  const H = 70;
  const chars = [...code].map((letter) => {
    const lower = LOWER[letter];
    return {
      glyph: lower && Math.random() < 0.5 ? lower : UPPER[letter],
      scale: rand(1.3, 1.6),
      gap: rand(2.5, 5.5),
    };
  });
  const total = chars.reduce((sum, c, i) => sum + c.glyph.w * c.scale + (i ? c.gap : 0), 0);
  let left = (W - total) / 2;
  const letters = chars.map((c, i) => {
    if (i) left += c.gap;
    const d = placeGlyph(c.glyph, left, rand(44, 49), c.scale);
    left += c.glyph.w * c.scale;
    return `<path d="${d}" stroke="${pick(CAPTCHA_COLORS)}" stroke-width="${fmt(rand(2.4, 3.2))}"/>`;
  });
  const dots = Array.from(
    { length: 28 },
    () => `<circle cx="${fmt(rand(0, W))}" cy="${fmt(rand(0, H))}" r="${fmt(rand(0.7, 1.5))}" fill="${pick(CAPTCHA_COLORS)}" opacity="0.45"/>`,
  );
  const lines = Array.from(
    { length: 3 },
    () =>
      `<path d="M${fmt(rand(0, 25))} ${fmt(rand(12, 58))} C${fmt(rand(50, 90))} ${fmt(rand(0, H))} ${fmt(rand(130, 170))} ${fmt(rand(0, H))} ${fmt(rand(195, W))} ${fmt(rand(12, 58))}" stroke="${pick(CAPTCHA_COLORS)}" stroke-width="${fmt(rand(0.8, 1.3))}" opacity="0.5"/>`,
  );
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
    `<rect width="${W}" height="${H}" fill="#eef0f2"/>${dots.join('')}` +
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${letters.join('')}${lines.join('')}</g></svg>`
  );
};

const captchaSecret = () => {
  const own = process.env.CAPTCHA_SECRET?.trim();
  if (own) return own;
  const graphSecret = process.env.MS_GRAPH_CLIENT_SECRET?.trim();
  return graphSecret ? createHmac('sha256', graphSecret).update('vovsmart-captcha').digest('hex') : '';
};

const signCaptcha = (secret: string, expires: number, nonce: string, answer: string) =>
  createHmac('sha256', secret).update(`${expires}.${nonce}.${answer.toUpperCase()}`).digest('base64url');

/** Tạo nội dung cookie cho một mã (xuất ra để kiểm thử). Trả về '' nếu chưa có khoá ký. */
export const makeCaptchaToken = (code: string, issuedAt = Date.now()) => {
  const secret = captchaSecret();
  if (!secret) return '';
  const expires = issuedAt + CAPTCHA_TTL_MS;
  const nonce = randomBytes(12).toString('base64url');
  return `${expires}.${nonce}.${signCaptcha(secret, expires, nonce, code)}`;
};

/** Mã đã dùng (theo từng máy chủ đang chạy) – chặn gửi lại nhiều lần bằng cùng một mã */
const usedCaptchas = new Map<string, number>();

const checkCaptcha = (token: string, answer: string, now = Date.now()) => {
  const secret = captchaSecret();
  const [expiresText, nonce, signature] = token.split('.');
  const expires = Number(expiresText);
  if (!secret || !answer || !nonce || !signature || !Number.isFinite(expires) || expires < now) return false;
  for (const [key, until] of usedCaptchas) if (until < now) usedCaptchas.delete(key);
  if (usedCaptchas.has(nonce)) return false;
  usedCaptchas.set(nonce, expires);
  const expected = Buffer.from(signCaptcha(secret, expires, nonce, answer));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
};

const captchaCookie = (value: string, maxAgeSeconds: number) =>
  `${CAPTCHA_COOKIE}=${value}; Path=${CAPTCHA_PATH}; Max-Age=${maxAgeSeconds}; HttpOnly; Secure; SameSite=Strict`;

const readCookie = (req: IncomingMessage, name: string) => {
  for (const part of String(req.headers.cookie ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return '';
};

const sendCaptchaImage = (res: ServerResponse) => {
  const code = Array.from({ length: CAPTCHA_LENGTH }, () => CAPTCHA_LETTERS[randomInt(CAPTCHA_LETTERS.length)]).join('');
  const token = makeCaptchaToken(code);
  if (!token) {
    json(res, 500, { ok: false, error: 'Email service is not configured.' });
    return;
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Set-Cookie', captchaCookie(token, CAPTCHA_TTL_MS / 1000));
  res.end(renderCaptchaSvg(code));
};

/** Vô hiệu hoá liên kết trong nội dung khách nhập để người nhận không bấm nhầm: https:// → hxxps://, www. → www[.] */
const defangLinks = (value: string) =>
  value.replace(/\bhttp(s?):\/\//gi, 'hxxp$1://').replace(/\bwww\./gi, 'www[.]');

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatMessageHtml = (value: string) => escapeHtml(value).replace(/\r?\n/g, '<br>');

const json = (res: ServerResponse, statusCode: number, body: unknown) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
};

const readBody = async (req: RequestWithBody): Promise<{ payload: InquiryPayload; isFormPost: boolean }> => {
  const contentType = String(req.headers['content-type'] ?? '').toLowerCase();
  const isFormPost = contentType.includes('application/x-www-form-urlencoded');

  // Vercel thường đã tự phân tích body thành object
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return { payload: req.body as InquiryPayload, isFormPost };
  }

  let rawBody = '';
  if (typeof req.body === 'string') {
    rawBody = req.body;
  } else if (Buffer.isBuffer(req.body)) {
    rawBody = req.body.toString('utf8');
  } else {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    rawBody = Buffer.concat(chunks).toString('utf8');
  }

  rawBody = rawBody.trim();
  if (!rawBody) {
    return { payload: {}, isFormPost };
  }
  if (isFormPost) {
    return { payload: Object.fromEntries(new URLSearchParams(rawBody)), isFormPost };
  }
  const parsed: unknown = JSON.parse(rawBody);
  const payload = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as InquiryPayload) : {};
  return { payload, isFormPost };
};

const httpsRequest = (url: string, body: string, headers: Record<string, string>): Promise<HttpsResponse> => {
  return new Promise((resolve, reject) => {
    const request = https.request(url, { method: 'POST', headers }, (response) => {
      let data = '';

      response.setEncoding('utf8');
      response.on('data', (chunk) => {
        data += chunk;
      });
      response.on('end', () => {
        resolve({ statusCode: response.statusCode ?? 0, body: data });
      });
    });

    request.on('error', reject);
    request.write(body);
    request.end();
  });
};

const getGraphAccessToken = async () => {
  const tenantId = process.env.MS_GRAPH_TENANT_ID?.trim();
  const clientId = process.env.MS_GRAPH_CLIENT_ID?.trim();
  const clientSecret = process.env.MS_GRAPH_CLIENT_SECRET?.trim();

  if (!tenantId || !clientId || !clientSecret) {
    throw new Error('Microsoft Graph credentials are not configured.');
  }

  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    scope: 'https://graph.microsoft.com/.default',
    grant_type: 'client_credentials'
  });

  const response = await httpsRequest(
    `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    params.toString(),
    { 'Content-Type': 'application/x-www-form-urlencoded' }
  );

  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error(`Microsoft token request failed with status ${response.statusCode}: ${response.body}`);
  }

  const token = JSON.parse(response.body) as GraphTokenResponse;
  if (!token.access_token) {
    throw new Error('Microsoft token response did not include an access token.');
  }

  return token.access_token;
};

const sendGraphMail = async ({
  accessToken,
  sender,
  recipient,
  replyTo,
  subject,
  text,
  html
}: {
  accessToken: string;
  sender: string;
  recipient: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}) => {
  const body = JSON.stringify({
    message: {
      subject,
      body: {
        contentType: 'HTML',
        content: html
      },
      toRecipients: [{ emailAddress: { address: recipient } }],
      replyTo: [{ emailAddress: { address: replyTo } }]
    },
    saveToSentItems: true
  });

  const response = await httpsRequest(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`,
    body,
    {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  );

  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error(`Microsoft Graph sendMail failed with status ${response.statusCode}: ${response.body}`);
  }
};

export default async function handler(req: RequestWithBody, res: ServerResponse) {
  if (req.method === 'GET' && new URL(req.url ?? '/', 'http://localhost').searchParams.has('captcha')) {
    sendCaptchaImage(res);
    return;
  }

  if (req.method !== 'POST') {
    json(res, 405, { ok: false, error: 'Method Not Allowed' });
    return;
  }

  let payload: InquiryPayload;
  let isFormPost = false;
  try {
    ({ payload, isFormPost } = await readBody(req));
  } catch {
    json(res, 400, { ok: false, error: 'Invalid request body' });
    return;
  }

  const lang = payload.lang === 'vi' ? 'vi' : 'en';
  const reply = (statusCode: number, body: { ok: boolean; error?: string }) =>
    isFormPost
      ? redirectToPage(res, lang, body.ok ? 'contact-sent' : body.error === CAPTCHA_ERROR ? 'contact-badcode' : 'contact-failed')
      : json(res, statusCode, body);

  // Ô bẫy chống thư rác có dữ liệu → máy tự động gửi: báo thành công nhưng không gửi email
  if (asText(payload.hp_field, 200)) {
    reply(200, { ok: true });
    return;
  }

  try {
    const name = asText(payload.name, 120);
    const email = asText(payload.email, 200);
    const message = asText(payload.message, 5000);

    if (!name || !email || !message) {
      reply(400, { ok: false, error: 'Missing required fields' });
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      reply(400, { ok: false, error: 'Invalid email address' });
      return;
    }

    if (NAME_FORBIDDEN.test(name)) {
      reply(400, { ok: false, error: 'Invalid name' });
      return;
    }

    // Mã bảo mật: mỗi mã chỉ dùng một lần, nên xoá cookie dù đúng hay sai
    const captchaAnswer = asText(payload.captcha, 20).replace(/\s+/g, '');
    const captchaOk = checkCaptcha(readCookie(req, CAPTCHA_COOKIE), captchaAnswer);
    res.setHeader('Set-Cookie', captchaCookie('', 0));
    if (!captchaOk) {
      reply(400, { ok: false, error: CAPTCHA_ERROR });
      return;
    }

    const sender = process.env.MS_GRAPH_SENDER?.trim();
    const recipient = process.env.CONTACT_RECIPIENT?.trim();

    if (!sender || !recipient) {
      reply(500, { ok: false, error: 'Email service is not configured.' });
      return;
    }

    const submittedAt = new Date().toLocaleString('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
    const pageLabel = lang === 'vi' ? 'Vietnamese (/vi)' : 'English (/)';
    const plainText = `New website inquiry - VOV Smart

Name: ${name}
Email: ${email}
Page: ${pageLabel}
Submitted: ${submittedAt} (GMT+7)

Message:
${defangLinks(message)}`;
    const html = `
      <!doctype html>
      <html>
        <body style="margin:0;padding:0;background:#f3f6fa;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f6fa;padding:28px 12px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
                  <tr>
                    <td style="background:#003b5c;padding:24px 28px;color:#ffffff;">
                      <div style="font-size:12px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#93c5fd;">VOV Smart Website</div>
                      <h1 style="margin:8px 0 0;font-size:24px;line-height:32px;font-weight:800;">New Contact Inquiry</h1>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 28px;background:#fff7ed;border-bottom:1px solid #fed7aa;color:#9a3412;font-size:13px;line-height:20px;">
                      <strong>Cảnh báo:</strong> nội dung dưới đây do khách truy cập website tự nhập, chưa được xác minh. Không bấm liên kết, mở tệp, chuyển tiền hay cung cấp mật khẩu theo yêu cầu trong thư này. Liên kết đã bị vô hiệu hoá (hxxp, www[.]).<br>
                      <strong>Warning:</strong> this content was typed by a website visitor and is not verified. Do not click links, open files, send money or share passwords because of it.
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:28px;">
                      <p style="margin:0 0 20px;font-size:15px;line-height:24px;color:#475569;">
                        A visitor submitted the contact form on the VOV Smart website.
                      </p>

                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 10px;margin-bottom:22px;">
                        <tr>
                          <td style="width:120px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-right:0;border-radius:10px 0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;color:#64748b;">Name</td>
                          <td style="padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:0 10px 10px 0;font-size:15px;font-weight:700;color:#0f172a;">${escapeHtml(name)}</td>
                        </tr>
                        <tr>
                          <td style="width:120px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-right:0;border-radius:10px 0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;color:#64748b;">Email</td>
                          <td style="padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:0 10px 10px 0;font-size:15px;color:#0f172a;">
                            <a href="mailto:${escapeHtml(email)}" style="color:#007BFF;text-decoration:none;font-weight:700;">${escapeHtml(email)}</a>
                          </td>
                        </tr>
                        <tr>
                          <td style="width:120px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-right:0;border-radius:10px 0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;color:#64748b;">Page</td>
                          <td style="padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:0 10px 10px 0;font-size:15px;color:#0f172a;">${escapeHtml(pageLabel)}</td>
                        </tr>
                        <tr>
                          <td style="width:120px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-right:0;border-radius:10px 0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;color:#64748b;">Submitted</td>
                          <td style="padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:0 10px 10px 0;font-size:15px;color:#0f172a;">${escapeHtml(submittedAt)} GMT+7</td>
                        </tr>
                      </table>

                      <div style="margin-top:20px;">
                        <div style="margin-bottom:8px;font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#64748b;">Message</div>
                        <div style="padding:18px 20px;background:#003b5c;border-radius:12px;color:#e2e8f0;font-size:16px;line-height:26px;white-space:normal;">
                          ${formatMessageHtml(defangLinks(message))}
                        </div>
                      </div>

                      <div style="margin-top:24px;">
                        <a href="mailto:${escapeHtml(email)}" style="display:inline-block;background:#007BFF;color:#ffffff;text-decoration:none;font-size:14px;font-weight:800;padding:12px 18px;border-radius:10px;">Reply to ${escapeHtml(name)}</a>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:18px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;line-height:18px;">
                      VOV Smart Technology JSC - Automation, Smart Building, Smart Factory & Digitalization
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>`;

    const accessToken = await getGraphAccessToken();
    await sendGraphMail({
      accessToken,
      sender,
      recipient,
      replyTo: email,
      subject: `New inquiry from ${name}`,
      text: plainText,
      html
    });

    reply(200, { ok: true });
  } catch (err) {
    console.error('Failed to send contact inquiry', err);
    reply(500, { ok: false, error: 'Failed to send inquiry email' });
  }
}
