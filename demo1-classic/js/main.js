'use strict';

// رستا - دمو کلاسیک
// تم روشن/تاریک با ذخیره انتخاب کاربر + اسکرول نرم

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
});
