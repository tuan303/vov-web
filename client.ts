// JavaScript duy nhất chạy trên trình duyệt (vài KB): gửi biểu mẫu liên hệ không cần tải lại trang.
// Nếu trình duyệt quá cũ hoặc tắt JavaScript, biểu mẫu vẫn gửi được theo cách thông thường.
import './styles.css';

// Menu điện thoại (thẻ details): đóng lại khi chọn một mục hoặc bấm ra ngoài
document.querySelectorAll<HTMLDetailsElement>('details[data-menu]').forEach((menu) => {
  menu.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a')) menu.open = false;
  });
  document.addEventListener('click', (event) => {
    if (menu.open && !menu.contains(event.target as Node)) menu.open = false;
  });
});

const form = document.getElementById('contact-form') as HTMLFormElement | null;

if (form && typeof window.fetch === 'function') {
  const status = form.querySelector<HTMLElement>('[data-status]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const idleLabel = button?.textContent ?? '';
  const msg = form.dataset;

  // Mã bảo mật: mỗi mã chỉ dùng được một lần, nên sau mỗi lần gửi đều tải mã mới
  const captchaImage = form.querySelector<HTMLImageElement>('[data-captcha-image]');
  const captchaInput = form.querySelector<HTMLInputElement>('input[name="captcha"]');
  const captchaRefresh = form.querySelector<HTMLButtonElement>('[data-captcha-refresh]');
  const newCaptcha = () => {
    if (captchaImage) {
      const url = new URL(captchaImage.getAttribute('src') ?? '', window.location.href);
      url.searchParams.set('t', String(Date.now()));
      captchaImage.src = url.pathname + url.search;
    }
    if (captchaInput) captchaInput.value = '';
  };
  captchaRefresh?.classList.replace('hidden', 'flex');
  captchaRefresh?.addEventListener('click', () => {
    newCaptcha();
    captchaInput?.focus();
  });

  const show = (state: 'success' | 'error' | '', text: string) => {
    if (!status) return;
    status.textContent = text;
    status.dataset.state = state;
    status.hidden = !text;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!button || button.disabled) return;

    const data: Record<string, string> = {};
    new FormData(form).forEach((value, key) => {
      data[key] = typeof value === 'string' ? value : '';
    });

    button.disabled = true;
    button.textContent = msg.msgSending ?? idleLabel;
    show('', '');

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result && result.ok) {
        form.reset();
        show('success', msg.msgSuccess ?? '');
      } else if (result && result.error === 'Invalid security code') {
        show('error', msg.msgCaptcha ?? msg.msgError ?? '');
        newCaptcha();
        captchaInput?.focus();
        return;
      } else {
        show('error', msg.msgError ?? '');
      }
      newCaptcha();
    } catch {
      show('error', msg.msgError ?? '');
      newCaptcha();
    } finally {
      button.disabled = false;
      button.textContent = idleLabel;
    }
  });
}
