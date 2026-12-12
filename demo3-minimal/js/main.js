// Rasta 2.0.0 — مینیمال
// رستا — دمو مینیمال
// تم روشن/تیره، زبان فارسی/انگلیسی، رنگ تأکیدی، کارت تماس، فرم تماس و محو شدن آرام بخش‌ها
// کلیدهای ذخیره‌سازی مخصوص همین دمو هستند تا انتخاب هر دمو جدا بماند

const root = document.documentElement;
const KEYS = { theme: 'rasta-demo3-theme', lang: 'rasta-demo3-lang', color: 'rasta-demo3-color' };
const CONTACT_EMAIL = 'negar.hosseini@example.com';

// حافظه مرورگر؛ روی file:// هم نباید خطا بدهد
function store(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch (e) {
    return null;
  }
}

// تم؛ اولین بازدید از تنظیم سیستم پیروی می‌کند و ذخیره فقط با کلیک است
const themeToggle = document.getElementById('themeToggle');
const savedTheme = store(KEYS.theme);
root.setAttribute('data-theme',
  savedTheme === 'dark' || savedTheme === 'light'
    ? savedTheme
    : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store(KEYS.theme, next);
  });
}

// زبان؛ متن فارسی از خود صفحه خوانده و نگه داشته می‌شود
const langToggle = document.getElementById('langToggle');
const translatable = document.querySelectorAll('[data-en]');
// برچسب‌های دسترس‌پذیری و متن جایگزین عکس‌ها هم با زبان عوض می‌شوند
const attrItems = document.querySelectorAll('[data-en-aria], [data-en-alt], [data-en-title], [data-en-content]');
attrItems.forEach((el) => {
  if (el.hasAttribute('data-en-aria')) el.dataset.faAria = el.getAttribute('aria-label') || '';
  if (el.hasAttribute('data-en-alt')) el.dataset.faAlt = el.getAttribute('alt') || '';
  if (el.hasAttribute('data-en-title')) el.dataset.faTitle = el.getAttribute('title') || '';
  if (el.hasAttribute('data-en-content')) el.dataset.faContent = el.getAttribute('content') || '';
});

function applyLang(lang) {
  const en = lang === 'en';
  root.setAttribute('lang', en ? 'en' : 'fa');
  root.setAttribute('dir', en ? 'ltr' : 'rtl');
  translatable.forEach((el) => {
    if (el.dataset.fa === undefined) el.dataset.fa = el.textContent;
    el.textContent = en ? el.dataset.en : el.dataset.fa;
  });
  attrItems.forEach((el) => {
    if (el.hasAttribute('data-en-aria')) el.setAttribute('aria-label', en ? el.getAttribute('data-en-aria') : el.dataset.faAria);
    if (el.hasAttribute('data-en-alt')) el.setAttribute('alt', en ? el.getAttribute('data-en-alt') : el.dataset.faAlt);
    if (el.hasAttribute('data-en-title')) el.setAttribute('title', en ? el.getAttribute('data-en-title') : el.dataset.faTitle);
    if (el.hasAttribute('data-en-content')) el.setAttribute('content', en ? el.getAttribute('data-en-content') : el.dataset.faContent);
  });
  if (langToggle) langToggle.textContent = en ? 'فا' : 'EN';
}

applyLang(store(KEYS.lang) === 'en' ? 'en' : 'fa');

if (langToggle) {
  langToggle.addEventListener('click', () => {
    const next = root.getAttribute('lang') === 'en' ? 'fa' : 'en';
    applyLang(next);
    store(KEYS.lang, next);
  });
}

// رنگ تأکیدی
const swatches = document.querySelectorAll('.swatch');

function applyColor(color) {
  root.setAttribute('data-color', color);
  swatches.forEach((s) => {
    s.setAttribute('aria-pressed', s.dataset.colorValue === color ? 'true' : 'false');
  });
}

const savedColor = store(KEYS.color);
applyColor(['black', 'brown', 'green', 'navy'].includes(savedColor) ? savedColor : 'black');

swatches.forEach((s) => {
  s.addEventListener('click', () => {
    applyColor(s.dataset.colorValue);
    store(KEYS.color, s.dataset.colorValue);
  });
});

// کارت تماس: کد QR و دانلود فایل vCard، هر دو از یک متن واحد
const vcardText = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  'N:Hosseini;Negar;;;',
  'FN:Negar Hosseini',
  'TITLE:Graphic Designer',
  'TEL;TYPE=CELL:+989120000000',
  'EMAIL:negar.hosseini@example.com',
  'END:VCARD'
].join('\r\n') + '\r\n';
// اگر کارت تماس برای کد QR بلند باشد، نسخه کوتاه (نام و راه‌های تماس اصلی)
// می‌نشیند؛ کد هرگز بی‌صدا خالی نمی‌ماند
function qrSvgFor(card) {
  let svg = window.RastaQR ? RastaQR.toSvg(card) : '';
  if (svg) return { svg, trimmed: false };
  const keep = /^(BEGIN|VERSION|FN|TEL|EMAIL|URL|END)[:;]/;
  const short = card.split(/\r\n|\n/).filter((l) => keep.test(l)).join('\r\n') + '\r\n';
  svg = window.RastaQR ? RastaQR.toSvg(short) : '';
  if (svg) return { svg, trimmed: true };
  const m = card.match(/^EMAIL[^:\r\n]*:([^\r\n]+)/m) ||
            card.match(/^TEL[^:\r\n]*:([^\r\n]+)/m) ||
            card.match(/^URL[^:\r\n]*:([^\r\n]+)/m);
  if (m && window.RastaQR) {
    const one = /^EMAIL/m.test(m[0]) ? 'mailto:' + m[1].trim()
      : /^TEL/m.test(m[0]) ? 'tel:' + m[1].trim() : m[1].trim();
    svg = RastaQR.toSvg(one);
    if (svg) return { svg, trimmed: true };
  }
  return { svg: '', trimmed: true };
}
window.RastaContact = { buildVCard: () => vcardText, qrSvgFor };

const qrBox = document.getElementById('qrCode');
if (qrBox && window.RastaQR) {
  const qr = qrSvgFor(vcardText);
  if (qr.svg) qrBox.innerHTML = qr.svg;
  if (qr.trimmed) {
    const cap = qrBox.parentElement.querySelector('figcaption');
    if (cap) {
      cap.dataset.fa = 'برای ذخیره نام و راه‌های تماس اصلی اسکن کنید';
      cap.setAttribute('data-en', 'Scan to save my name and main contact details');
      cap.textContent = root.getAttribute('lang') === 'en'
        ? cap.getAttribute('data-en') : cap.dataset.fa;
    }
  }
}

const vcardBtn = document.getElementById('vcardBtn');
if (vcardBtn) {
  vcardBtn.addEventListener('click', () => {
    const blob = new Blob([vcardText], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'negar-hosseini.vcf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

const printBtn = document.getElementById('printBtn');
if (printBtn) {
  printBtn.addEventListener('click', () => window.print());
}

// فرم تماس؛ قالب ایستا سرور ندارد، پس برنامه ایمیل خود بازدیدکننده باز می‌شود
// و پیام با نشانی خودش فرستاده می‌شود. صفحه جابه‌جا نمی‌شود.
const form = document.querySelector('.contact-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const en = root.getAttribute('lang') === 'en';
    const status = form.querySelector('.form-status');
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    const missing = !name ? form.elements.name
      : (!email || email.indexOf('@') < 1) ? form.elements.email
      : !message ? form.elements.message : null;
    if (missing) {
      if (status) status.textContent = en
        ? 'Please fill in your name, a valid email and your message first.'
        : 'لطفاً اول نام، یک ایمیل معتبر و متن پیام را کامل کنید.';
      missing.focus();
      return;
    }
    const subject = en ? 'Message from your website — ' + name
                       : 'پیام از وب‌سایت شما — ' + name;
    const body = (en ? 'Name: ' : 'نام: ') + name + '\n'
      + (en ? 'Email: ' : 'ایمیل: ') + email + '\n\n' + message;
    const link = document.createElement('a');
    link.href = 'mailto:' + CONTACT_EMAIL
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (status) status.textContent = en
      ? 'Your email app should open now — press send there to deliver the message.'
      : 'برنامه ایمیل شما باید حالا باز شود؛ برای فرستادن پیام، آنجا دکمه ارسال را بزنید.';
  });
}

// بخش‌ها موقع ورود به صفحه آرام ظاهر شوند
const sections = document.querySelectorAll('section');
sections.forEach((s) => {
  s.style.opacity = '0';
  s.style.transition = 'opacity 0.8s ease';
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
sections.forEach((s) => observer.observe(s));

// اسکرول نرم
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
    // لینک پرش: فوکوس صفحه‌کلید هم به محتوای اصلی برود
    if (a.classList.contains('skip-link')) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
});
