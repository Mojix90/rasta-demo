// Rasta 2.0.0 — مدرن
'use strict';
// رستا - دمو مدرن
var MOON_ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
var SUN_ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
// تم روشن/تاریک، زبان فارسی/انگلیسی، رنگ قالب، کارت تماس، فرم تماس و چاپ
// کلیدهای ذخیره‌سازی مخصوص همین دمو هستند تا انتخاب هر دمو جدا بماند

document.addEventListener('DOMContentLoaded', function () {
    var html = document.documentElement;
    var KEYS = { theme: 'rasta-demo2-theme', lang: 'rasta-demo2-lang', color: 'rasta-demo2-color' };
    var CONTACT_EMAIL = 'sara.karimi@example.com';

    // ذخیره‌سازی امن؛ روی بعضی مرورگرها با فایل محلی خطا می‌دهد
    function storeGet(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function storeSet(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* بی‌خیال */ }
    }

    // اولین بازدید: از تنظیم سیستم پیروی کن؛ ذخیره فقط با کلیک کاربر
    var themeToggle = document.getElementById('themeToggle');
    var savedTheme = storeGet(KEYS.theme);
    if (savedTheme !== 'dark' && savedTheme !== 'light') {
        savedTheme = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    html.setAttribute('data-theme', savedTheme);
    setThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', next);
            storeSet(KEYS.theme, next);
            setThemeIcon(next);
        });
    }

    function setThemeIcon(theme) {
        if (themeToggle) themeToggle.innerHTML = theme === 'dark' ? SUN_ICON : MOON_ICON;
    }

    // ---------- زبان فارسی/انگلیسی ----------
    var langToggle = document.getElementById('langToggle');
    var langItems = document.querySelectorAll('[data-en]');
    // متن فارسی اصلی را همان بار اول نگه دار
    langItems.forEach(function (el) {
        el.setAttribute('data-fa', el.textContent);
    });

    // برچسب‌های دسترس‌پذیری و متن جایگزین عکس‌ها هم با زبان عوض می‌شوند
    var attrItems = document.querySelectorAll('[data-en-aria], [data-en-alt], [data-en-title], [data-en-content]');
    attrItems.forEach(function (el) {
        if (el.hasAttribute('data-en-aria')) el.dataset.faAria = el.getAttribute('aria-label') || '';
        if (el.hasAttribute('data-en-alt')) el.dataset.faAlt = el.getAttribute('alt') || '';
        if (el.hasAttribute('data-en-title')) el.dataset.faTitle = el.getAttribute('title') || '';
        if (el.hasAttribute('data-en-content')) el.dataset.faContent = el.getAttribute('content') || '';
    });

    function applyLang(lang) {
        var en = lang === 'en';
        html.setAttribute('lang', en ? 'en' : 'fa');
        html.setAttribute('dir', en ? 'ltr' : 'rtl');
        langItems.forEach(function (el) {
            el.textContent = en ? el.getAttribute('data-en') : el.getAttribute('data-fa');
        });
        attrItems.forEach(function (el) {
            if (el.hasAttribute('data-en-aria')) el.setAttribute('aria-label', en ? el.getAttribute('data-en-aria') : el.dataset.faAria);
            if (el.hasAttribute('data-en-alt')) el.setAttribute('alt', en ? el.getAttribute('data-en-alt') : el.dataset.faAlt);
            if (el.hasAttribute('data-en-title')) el.setAttribute('title', en ? el.getAttribute('data-en-title') : el.dataset.faTitle);
            if (el.hasAttribute('data-en-content')) el.setAttribute('content', en ? el.getAttribute('data-en-content') : el.dataset.faContent);
        });
        if (langToggle) langToggle.textContent = en ? 'فا' : 'EN';
        html.classList.remove('rasta-pending');
    }

    applyLang(storeGet(KEYS.lang) === 'en' ? 'en' : 'fa');

    if (langToggle) {
        langToggle.addEventListener('click', function () {
            var next = html.getAttribute('lang') === 'en' ? 'fa' : 'en';
            applyLang(next);
            storeSet(KEYS.lang, next);
        });
    }

    // ---------- رنگ قالب ----------
    var swatches = document.querySelectorAll('.swatch[data-color-value]');

    function applyColor(color) {
        html.setAttribute('data-color', color);
        swatches.forEach(function (btn) {
            var active = btn.getAttribute('data-color-value') === color;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    var savedColor = storeGet(KEYS.color);
    applyColor(['blue', 'violet', 'rose', 'green'].indexOf(savedColor) >= 0 ? savedColor : 'blue');

    swatches.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var color = btn.getAttribute('data-color-value');
            applyColor(color);
            storeSet(KEYS.color, color);
        });
    });

    // کارت تماس
    // یک متن واحد برای هر دو؛ کد QR دقیقاً همین فایل را در خود دارد
    var vcard = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:Karimi;Sara;;;',
        'FN:Sara Karimi',
        'TITLE:Product Designer',
        'TEL;TYPE=CELL:+989120000000',
        'EMAIL:sara.karimi@example.com',
        'END:VCARD'
    ].join('\r\n') + '\r\n';
    // اگر کارت تماس برای کد QR بلند باشد، نسخه کوتاه (نام و راه‌های تماس
    // اصلی) می‌نشیند؛ کد هرگز بی‌صدا خالی نمی‌ماند
    function qrSvgFor(card) {
        var svg = window.RastaQR ? RastaQR.toSvg(card) : '';
        if (svg) return { svg: svg, trimmed: false, mode: 'full' };
        var keep = /^(BEGIN|VERSION|FN|TEL|EMAIL|URL|END)[:;]/;
        var short = card.split(/\r\n|\n/).filter(function (l) { return keep.test(l); })
            .join('\r\n') + '\r\n';
        svg = window.RastaQR ? RastaQR.toSvg(short) : '';
        if (svg) return { svg: svg, trimmed: true, mode: 'main' };
        var m = card.match(/^EMAIL[^:\r\n]*:([^\r\n]+)/m) ||
                card.match(/^TEL[^:\r\n]*:([^\r\n]+)/m) ||
                card.match(/^URL[^:\r\n]*:([^\r\n]+)/m);
        if (m && window.RastaQR) {
            var one = /^EMAIL/m.test(m[0]) ? 'mailto:' + m[1].trim()
                : /^TEL/m.test(m[0]) ? 'tel:' + m[1].trim() : m[1].trim();
            svg = RastaQR.toSvg(one);
            if (svg) return { svg: svg, trimmed: true, mode: 'one' };
        }
        return { svg: '', trimmed: true, mode: 'none' };
    }

    var qrBox = document.getElementById('contactQr');
    if (qrBox) {
        var qr = window.RastaQR ? qrSvgFor(vcard) : { svg: '', mode: 'none' };
        var cap = document.querySelector('.contact-card-hint');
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
            cap.textContent = html.getAttribute('lang') === 'en' ? capEn : capFa;
        }
    }

    var vcardBtn = document.getElementById('vcardBtn');
    if (vcardBtn) {
        vcardBtn.addEventListener('click', function () {
            var blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = 'sara-karimi.vcf';
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        });
    }

    var printBtn = document.getElementById('printBtn');
    if (printBtn) {
        printBtn.addEventListener('click', function () { window.print(); });
    }

    // ---------- فرم تماس ----------
    // قالب ایستا سرور ندارد؛ فرم برنامه ایمیل خود بازدیدکننده را باز می‌کند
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
var form = document.querySelector('.contact-form');
    if (form) {
                var counter = document.getElementById('message-counter');
        function updateCounter() {
            if (!counter) return;
            var len = form.elements.message.value.length;
            var enNow = html.getAttribute('lang') === 'en';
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
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var en = html.getAttribute('lang') === 'en';
            var status = form.querySelector('.form-status');
            var name = form.elements.name.value.trim();
            var email = form.elements.email.value.trim();
            var message = form.elements.message.value.trim();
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
            var subject = en ? 'Message from your website — ' + name
                             : 'پیام از وب‌سایت شما — ' + name;
            var body = (en ? 'Name: ' : 'نام: ') + name + '\n'
                + (en ? 'Email: ' : 'ایمیل: ') + email + '\n\n' + message;
            var mailtoUrl = 'mailto:' + CONTACT_EMAIL
                + '?subject=' + encodeURIComponent(subject)
                + '&body=' + encodeURIComponent(body);
            if (mailtoUrl.length > 2000) {
                if (status) status.textContent = en
                    ? 'Your message is too long for an email link; please shorten it or write to ' + CONTACT_EMAIL + ' directly.'
                    : 'پیام شما برای پیوند ایمیل بلند است؛ لطفاً کوتاه‌ترش کنید یا مستقیم به ' + CONTACT_EMAIL + ' ایمیل بزنید.';
                form.elements.message.focus();
                return;
            }
            var link = document.createElement('a');
            link.href = mailtoUrl;
            document.body.appendChild(link);
            link.click();
            link.remove();
            if (status) status.textContent = en
                ? 'If your email app opened, press send there to deliver the message. If nothing opened, write to ' + CONTACT_EMAIL + ' directly.'
                : 'اگر برنامه ایمیل شما باز شد، آنجا دکمه ارسال را بزنید تا پیام فرستاده شود؛ اگر چیزی باز نشد، مستقیم به ' + CONTACT_EMAIL + ' ایمیل بزنید.';
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (!href || href.length < 2) return;
            var target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
            if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        });
    });
});
