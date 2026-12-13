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
    root.classList.remove('rasta-pending');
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
  if (svg) return { svg, trimmed: false, mode: 'full' };
  const keep = /^(BEGIN|VERSION|FN|TEL|EMAIL|URL|END)[:;]/;
  const short = card.split(/\r\n|\n/).filter((l) => keep.test(l)).join('\r\n') + '\r\n';
  svg = window.RastaQR ? RastaQR.toSvg(short) : '';
  if (svg) return { svg, trimmed: true, mode: 'main' };
  const m = card.match(/^EMAIL[^:\r\n]*:([^\r\n]+)/m) ||
            card.match(/^TEL[^:\r\n]*:([^\r\n]+)/m) ||
            card.match(/^URL[^:\r\n]*:([^\r\n]+)/m);
  if (m && window.RastaQR) {
    const one = /^EMAIL/m.test(m[0]) ? 'mailto:' + m[1].trim()
      : /^TEL/m.test(m[0]) ? 'tel:' + m[1].trim() : m[1].trim();
    svg = RastaQR.toSvg(one);
    if (svg) return { svg, trimmed: true, mode: 'one' };
  }
  return { svg: '', trimmed: true, mode: 'none' };
}

const qrBox = document.getElementById('qrCode');
if (qrBox) {
    const qr = window.RastaQR ? qrSvgFor(vcardText) : { svg: '', mode: 'none' };
    const cap = qrBox.parentElement.querySelector('figcaption');
    if (qr.svg) {
        qrBox.innerHTML = qr.svg;
    } else {
        qrBox.style.display = 'none';
    }
    if (cap && qr.mode !== 'full') {
        var capFa = qr.mode === 'main' ? 'برای ذخیره نام و راه‌های تماس اصلی اسکن کنید.'
            : qr.mode === 'one' ? 'کد فقط یک راه تماس را باز می‌کند؛ برای کارت کامل، دکمه دانلود کارت تماس را بزنید.'
            : 'کد QR ساخته نشد؛ از ایمیل و تلفن همین بخش استفاده کنید یا کارت تماس را دانلود کنید.';
        var capEn = qr.mode === 'main' ? 'Scan to save my name and main contact details.'
            : qr.mode === 'one' ? 'The code opens one contact route only; use the download button for the full card.'
            : 'The QR code could not be built; use the email and phone here, or download the contact card.';
        cap.setAttribute('data-fa', capFa);
        cap.dataset.fa = capFa;
        cap.setAttribute('data-en', capEn);
        cap.textContent = root.getAttribute('lang') === 'en' ? capEn : capFa;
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
// خطای هر فیلد کنار همان فیلد؛ شمارنده پیام هم سقف را پیش از ارسال نشان می‌دهد
function setFieldError(field, message) {
    var err = document.getElementById(field.id + '-error');
    if (message) {
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', field.id + '-error' + (field.id === 'message' ? ' message-counter' : ''));
        if (err) { err.textContent = message; err.hidden = false; }
    } else {
        field.removeAttribute('aria-invalid');
        if (field.id === 'message') field.setAttribute('aria-describedby', 'message-counter');
        else field.removeAttribute('aria-describedby');
        if (err) { err.textContent = ''; err.hidden = true; }
    }
}
function faNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
const form = document.querySelector('.contact-form');
if (form) {
      var counter = document.getElementById('message-counter');
    function updateCounter() {
        if (!counter) return;
        var len = form.elements.message.value.length;
        var enNow = root.getAttribute('lang') === 'en';
        counter.textContent = enNow ? len + ' of 800 characters' : faNum(len) + ' از ۸۰۰ نویسه';
        counter.classList.toggle('over', len > 800 || encodeURIComponent(form.elements.message.value).length > 1500);
    }
    ['name', 'email', 'message'].forEach(function (key) {
        form.elements[key].addEventListener('input', function () {
            setFieldError(form.elements[key], '');
            updateCounter();
        });
    });
    updateCounter();
    if (langToggle) langToggle.addEventListener('click', function () { setTimeout(updateCounter, 0); });
    form.addEventListener('submit', (e) => {
    e.preventDefault();
    const en = root.getAttribute('lang') === 'en';
    const status = form.querySelector('.form-status');
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    var firstBad = null;
    if (!name) { setFieldError(form.elements.name, en ? 'Please write your name.' : 'نامتان را بنویسید.'); firstBad = firstBad || form.elements.name; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setFieldError(form.elements.email, en ? 'This email does not look valid.' : 'این ایمیل درست به نظر نمی‌رسد.'); firstBad = firstBad || form.elements.email; }
    if (!message) { setFieldError(form.elements.message, en ? 'Please write your message.' : 'متن پیام را بنویسید.'); firstBad = firstBad || form.elements.message; }
    else if (message.length > 800) { setFieldError(form.elements.message, en ? 'Your message is longer than 800 characters; please shorten it.' : 'پیام شما از ۸۰۰ نویسه بلندتر است؛ لطفاً کوتاه‌ترش کنید.'); firstBad = firstBad || form.elements.message; }
    if (firstBad) {
        if (status) status.textContent = en ? 'Please fix the marked fields first.' : 'لطفاً اول فیلدهای مشخص‌شده را اصلاح کنید.';
        firstBad.focus();
        return;
    }
    const subject = en ? 'Message from your website — ' + name
                       : 'پیام از وب‌سایت شما — ' + name;
    const body = (en ? 'Name: ' : 'نام: ') + name + '\n'
      + (en ? 'Email: ' : 'ایمیل: ') + email + '\n\n' + message;
    const mailtoUrl = 'mailto:' + CONTACT_EMAIL
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);
    if (mailtoUrl.length > 2000) {
      if (status) status.textContent = en
        ? 'Your message is too long for an email link; please shorten it or write to ' + CONTACT_EMAIL + ' directly.'
        : 'پیام شما برای پیوند ایمیل بلند است؛ لطفاً کوتاه‌ترش کنید یا مستقیم به ' + CONTACT_EMAIL + ' ایمیل بزنید.';
      form.elements.message.focus();
      return;
    }
    const link = document.createElement('a');
    link.href = mailtoUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (status) status.textContent = en
      ? 'If your email app opened, press send there to deliver the message. If nothing opened, write to ' + CONTACT_EMAIL + ' directly.'
      : 'اگر برنامه ایمیل شما باز شد، آنجا دکمه ارسال را بزنید تا پیام فرستاده شود؛ اگر چیزی باز نشد، مستقیم به ' + CONTACT_EMAIL + ' ایمیل بزنید.';
  });
}

// بخش‌ها موقع ورود به صفحه آرام ظاهر شوند؛ فقط وقتی IntersectionObserver هست
// و کاربر کاهش حرکت نخواسته باشد، وگرنه هیچ بخشی پنهان نمی‌ماند
const revealSections = document.querySelectorAll('main section');
const reducedMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  revealSections.forEach((s) => {
    // فقط بخش زیر صفحه پنهان شود؛ بخش دیده‌شده نباید چشمک بزند
    if (s.getBoundingClientRect().top > window.innerHeight) {
      s.classList.add('reveal-hidden');
    }
  });
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // بخشی که با پرش لنگر بالای صفحه مانده هم نباید پنهان بماند
        if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
          entry.target.classList.remove('reveal-hidden');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px -5% 0px' }
  );
  revealSections.forEach((s) => observer.observe(s));
  // پرش لنگر ممکن است بخشی را بدون ورود به صفحه بالای آن بگذارد؛
  // چنین بخشی با اسکرول بعدی آشکار می‌شود تا هیچ‌وقت پنهان نماند
  let revealTick = false;
  window.addEventListener('scroll', () => {
    if (revealTick) return;
    revealTick = true;
    requestAnimationFrame(() => {
      revealTick = false;
      revealSections.forEach((s) => {
        if (s.classList.contains('reveal-hidden') && s.getBoundingClientRect().bottom < 0) {
          s.classList.remove('reveal-hidden');
          observer.unobserve(s);
        }
      });
    });
  }, { passive: true });
}

// اسکرول نرم
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || href.length < 2) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});
