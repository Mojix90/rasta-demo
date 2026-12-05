// رستا — دمو مینیمال
// عوض کردن تم + محو شدن آرام بخش‌ها موقع اسکرول

const toggle = document.getElementById('themeToggle');
const root = document.documentElement;

// تم را از حافظه مرورگر بخوان
const saved = localStorage.getItem('rasta-theme') || 'light';
root.setAttribute('data-theme', saved);
toggle.textContent = saved === 'dark' ? '☀️' : '🌙';

toggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('rasta-theme', next);
  toggle.textContent = next === 'dark' ? '☀️' : '🌙';
});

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
  });
});
