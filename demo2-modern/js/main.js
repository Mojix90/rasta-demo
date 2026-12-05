// رستا - دمو مدرن
// تم روشن/تاریک + انیمیشن دایره‌های مهارت موقع اسکرول

document.addEventListener('DOMContentLoaded', function () {
    var themeToggle = document.getElementById('themeToggle');
    var html = document.documentElement;

    var savedTheme = localStorage.getItem('rasta-theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    setIcon(savedTheme);

    themeToggle.addEventListener('click', function () {
        var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('rasta-theme', next);
        setIcon(next);
    });

    function setIcon(theme) {
        themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    }

    // دایره‌های مهارت: وقتی به دید آمدند پر شوند
    var circles = document.querySelectorAll('.skill-circle .progress');
    var full = 2 * Math.PI * 65; // شعاع دایره ۶۵ است

    function fillVisibleCircles() {
        circles.forEach(function (circle) {
            var rect = circle.getBoundingClientRect();
            if (rect.top >= window.innerHeight || rect.bottom <= 0) return;
            if (circle.dataset.done) return;
            circle.dataset.done = '1';
            var target = parseFloat(circle.getAttribute('stroke-dashoffset'));
            circle.style.strokeDashoffset = full;
            // یک فریم صبر کن تا انیمیشن دیده شود
            requestAnimationFrame(function () {
                circle.style.strokeDashoffset = target;
            });
        });
    }

    fillVisibleCircles();
    window.addEventListener('scroll', fillVisibleCircles, { passive: true });

    // اسکرول نرم
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
});
