// Rasta 2.0.0 — کلاسیک
var MOON_ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var SUN_ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
'use strict';

// رستا - دمو کلاسیک
// تم روشن/تاریک، زبان فارسی/انگلیسی، رنگ قالب، کارت تماس، فرم تماس و چاپ
// کلیدهای ذخیره‌سازی مخصوص همین دمو هستند تا انتخاب هر دمو جدا بماند

var KEYS = { theme: 'rasta-demo1-theme', lang: 'rasta-demo1-lang', color: 'rasta-demo1-color' };
var COLORS = ['orange', 'blue', 'green', 'purple'];
var CONTACT_EMAIL = 'ali.mohammadi@example.com';

// ذخیره‌سازی گاهی روی فایل محلی خطا می‌دهد؛ بی‌سروصدا ردش کن
var store = {
    get: function (key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    },
    set: function (key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* مهم نیست */ }
    }
};

// متن کارت تماس؛ هم برای کد QR هم برای فایل دانلودی، دقیقاً یکی است
function buildVCard() {
    return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:Mohammadi;Ali;;;',
        'FN:Ali Mohammadi',
        'TITLE:Senior Frontend Developer',
        'TEL;TYPE=CELL:+989120000000',
        'EMAIL:ali.mohammadi@example.com',
        'END:VCARD'
    ].join('\r\n') + '\r\n';
}
// اگر کارت تماس برای کد QR بلند باشد، نسخه کوتاه (نام و راه‌های تماس اصلی)
// می‌نشیند؛ کد هرگز بی‌صدا خالی نمی‌ماند
function qrSvgFor(vcard) {
    var svg = window.RastaQR ? RastaQR.toSvg(vcard) : '';
    if (svg) return { svg: svg, trimmed: false };
    var keep = /^(BEGIN|VERSION|FN|TEL|EMAIL|URL|END)[:;]/;
    var short = vcard.split(/\r\n|\n/).filter(function (l) { return keep.test(l); })
        .join('\r\n') + '\r\n';
    svg = window.RastaQR ? RastaQR.toSvg(short) : '';
    if (svg) return { svg: svg, trimmed: true };
    var m = vcard.match(/^EMAIL[^:\r\n]*:([^\r\n]+)/m) ||
            vcard.match(/^TEL[^:\r\n]*:([^\r\n]+)/m) ||
            vcard.match(/^URL[^:\r\n]*:([^\r\n]+)/m);
    if (m && window.RastaQR) {
        var one = /^EMAIL/m.test(m[0]) ? 'mailto:' + m[1].trim()
            : /^TEL/m.test(m[0]) ? 'tel:' + m[1].trim() : m[1].trim();
        svg = RastaQR.toSvg(one);
        if (svg) return { svg: svg, trimmed: true };
    }
    return { svg: '', trimmed: true };
}
window.RastaContact = { buildVCard: buildVCard, qrSvgFor: qrSvgFor };

document.addEventListener('DOMContentLoaded', function () {
    var html = document.documentElement;
    var themeToggle = document.getElementById('themeToggle');
    var langToggle = document.getElementById('langToggle');

    // --- تم روشن/تاریک ---
    // اولین بازدید: از تنظیم سیستم پیروی کن؛ ذخیره فقط با کلیک کاربر
    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        if (themeToggle) themeToggle.innerHTML = theme === 'dark' ? SUN_ICON : MOON_ICON;
    }
    var savedTheme = store.get(KEYS.theme);
    if (savedTheme !== 'dark' && savedTheme !== 'light') {
        savedTheme = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    applyTheme(savedTheme);
    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            store.set(KEYS.theme, next);
        });
    }

    var swatches = document.querySelectorAll('[data-color-btn]');
    function applyColor(color) {
        html.setAttribute('data-color', color);
        swatches.forEach(function (btn) {
            var active = btn.getAttribute('data-color-btn') === color;
            btn.classList.toggle('selected', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }
    var savedColor = store.get(KEYS.color);
    applyColor(COLORS.indexOf(savedColor) >= 0 ? savedColor : 'orange');
    swatches.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var color = btn.getAttribute('data-color-btn');
            applyColor(color);
            store.set(KEYS.color, color);
        });
    });

    // --- زبان فارسی/انگلیسی ---
    // متن فارسی هر عنصر بار اول نگه داشته می‌شود تا برگشت ممکن باشد
    var langEls = document.querySelectorAll('[data-en]');
    langEls.forEach(function (el) { el.dataset.fa = el.textContent; });
    var titleEl = document.querySelector('title[data-en]');
    if (titleEl) titleEl.dataset.fa = titleEl.textContent;

    // برچسب‌های دسترس‌پذیری و متن جایگزین عکس‌ها هم با زبان عوض می‌شوند
    var attrEls = document.querySelectorAll('[data-en-aria], [data-en-alt], [data-en-title], [data-en-content]');
    attrEls.forEach(function (el) {
        if (el.hasAttribute('data-en-aria')) el.dataset.faAria = el.getAttribute('aria-label') || '';
        if (el.hasAttribute('data-en-alt')) el.dataset.faAlt = el.getAttribute('alt') || '';
        if (el.hasAttribute('data-en-title')) el.dataset.faTitle = el.getAttribute('title') || '';
        if (el.hasAttribute('data-en-content')) el.dataset.faContent = el.getAttribute('content') || '';
    });

    function applyLang(lang) {
        var en = lang === 'en';
        html.setAttribute('lang', en ? 'en' : 'fa');
        html.setAttribute('dir', en ? 'ltr' : 'rtl');
        langEls.forEach(function (el) {
            el.textContent = en ? el.getAttribute('data-en') : el.dataset.fa;
        });
        attrEls.forEach(function (el) {
            if (el.hasAttribute('data-en-aria')) el.setAttribute('aria-label', en ? el.getAttribute('data-en-aria') : el.dataset.faAria);
            if (el.hasAttribute('data-en-alt')) el.setAttribute('alt', en ? el.getAttribute('data-en-alt') : el.dataset.faAlt);
            if (el.hasAttribute('data-en-title')) el.setAttribute('title', en ? el.getAttribute('data-en-title') : el.dataset.faTitle);
            if (el.hasAttribute('data-en-content')) el.setAttribute('content', en ? el.getAttribute('data-en-content') : el.dataset.faContent);
        });
        if (titleEl) document.title = en ? titleEl.getAttribute('data-en') : titleEl.dataset.fa;
        if (langToggle) langToggle.textContent = en ? 'فا' : 'EN';
    }
    applyLang(store.get(KEYS.lang) === 'en' ? 'en' : 'fa');
    if (langToggle) {
        langToggle.addEventListener('click', function () {
            var next = html.getAttribute('lang') === 'en' ? 'fa' : 'en';
            applyLang(next);
            store.set(KEYS.lang, next);
        });
    }

    // --- کارت تماس: کد QR، دانلود فایل، چاپ ---
    var qrBox = document.getElementById('contactQr');
    if (qrBox && window.RastaQR) {
        var qr = qrSvgFor(buildVCard());
        if (qr.svg) qrBox.innerHTML = qr.svg;
        if (qr.trimmed) {
            var cap = qrBox.parentElement.querySelector('p');
            if (cap) {
                cap.dataset.fa = 'برای ذخیره نام و راه‌های تماس اصلی اسکن کنید.';
                cap.setAttribute('data-en', 'Scan to save my name and main contact details.');
                cap.textContent = html.getAttribute('lang') === 'en'
                    ? cap.getAttribute('data-en') : cap.dataset.fa;
            }
        }
    }
    var vcardBtn = document.getElementById('vcardBtn');
    if (vcardBtn) {
        vcardBtn.addEventListener('click', function () {
            var blob = new Blob([buildVCard()], { type: 'text/vcard;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'ali-mohammadi.vcf';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        });
    }
    var printBtn = document.getElementById('printBtn');
    if (printBtn) {
        printBtn.addEventListener('click', function () { window.print(); });
    }

    // --- فرم تماس ---
    // قالب ایستا سرور ندارد؛ فرم برنامه ایمیل خود بازدیدکننده را باز می‌کند
    // و پیام با نشانی خودش فرستاده می‌شود. صفحه جابه‌جا نمی‌شود.
    var form = document.querySelector('.contact-form');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var en = html.getAttribute('lang') === 'en';
            var status = form.querySelector('.form-status');
            var name = form.elements.name.value.trim();
            var email = form.elements.email.value.trim();
            var message = form.elements.message.value.trim();
            var missing = !name ? form.elements.name
                : (!email || email.indexOf('@') < 1) ? form.elements.email
                : !message ? form.elements.message : null;
            if (missing) {
                if (status) status.textContent = en
                    ? 'Please fill in your name, a valid email and your message first.'
                    : 'لطفاً اول نام، یک ایمیل معتبر و متن پیام را کامل کنید.';
                missing.focus();
                return;
            }
            var subject = en ? 'Message from your website — ' + name
                             : 'پیام از وب‌سایت شما — ' + name;
            var body = (en ? 'Name: ' : 'نام: ') + name + '\n'
                + (en ? 'Email: ' : 'ایمیل: ') + email + '\n\n' + message;
            var link = document.createElement('a');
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

    // اسکرول نرم برای لینک‌های داخلی
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (href.length < 2) return;
            var target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
            // لینک پرش: فوکوس صفحه‌کلید هم به محتوای اصلی برود
            if (this.classList.contains('skip-link')) {
                target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
            }
        });
    });

    // بخش فعال در نوار بالا (فقط پیوندهای همین صفحه)
    var navLinks = document.querySelectorAll('.topnav a');
    var sections = [];
    navLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        if (href.charAt(0) !== '#') return;
        var section = document.querySelector(href);
        if (section) sections.push({ link: link, section: section });
    });

    function markActiveSection() {
        if (!sections.length) return;
        var current = sections[0];
        sections.forEach(function (item) {
            if (item.section.getBoundingClientRect().top <= 120) current = item;
        });
        sections.forEach(function (item) { item.link.classList.remove('active'); });
        current.link.classList.add('active');
    }

    markActiveSection();
    window.addEventListener('scroll', markActiveSection, { passive: true });
});
