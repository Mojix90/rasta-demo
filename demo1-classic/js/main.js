'use strict';

// رستا - دمو کلاسیک
// تم روشن/تاریک با ذخیره انتخاب کاربر + اسکرول نرم + مشخص کردن بخش فعال در نوار بالا

document.addEventListener('DOMContentLoaded', function () {
    var themeToggle = document.getElementById('themeToggle');
    var html = document.documentElement;

    // تم ذخیره‌شده را بخوان، اگر نبود روشن
    var savedTheme = localStorage.getItem('rasta-theme') || 'light';
    applyTheme(savedTheme);

    themeToggle.addEventListener('click', function () {
        var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem('rasta-theme', next);
    });

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    }

    // اسکرول نرم برای لینک‌های داخلی
    var anchors = document.querySelectorAll('a[href^="#"]');
    anchors.forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // بخش فعال: پیوند همان بخشی که روی صفحه است، در نوار بالا رنگی شود
    var navLinks = document.querySelectorAll('.topnav a');
    var sections = [];
    navLinks.forEach(function (link) {
        var section = document.querySelector(link.getAttribute('href'));
        if (section) sections.push({ link: link, section: section });
    });

    function markActiveSection() {
        var current = sections[0];
        sections.forEach(function (item) {
            if (item.section.getBoundingClientRect().top <= 120) current = item;
        });
        navLinks.forEach(function (link) { link.classList.remove('active'); });
        if (current) current.link.classList.add('active');
    }

    markActiveSection();
    window.addEventListener('scroll', markActiveSection, { passive: true });
});
