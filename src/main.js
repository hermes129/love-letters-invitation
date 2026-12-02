import '@fontsource/special-elite/latin-400.css';
import '@fontsource/courier-prime/latin-400.css';
import '@fontsource/mrs-saint-delafield/latin-400.css';
import './styles.css';

const $ = (s, r = document) => r.querySelector(s);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A full URL: a relative one inside a custom property resolves against the
// stylesheet that uses it (dist/assets/), not the page.
document.body.style.setProperty('--backdrop', `url("${new URL('./assets/hands-sea.webp', document.baseURI).href}")`);

/* ── Red handwriting ──────────────────────────────────────────────────────
   Corinthians, written out the way someone fills the margin of a letter:
   three lines, each starting a little further along. */
const LINE = 'Love is patient, love is kind · ';
document.querySelectorAll('.scrawl').forEach((el, i) => {
  el.innerHTML = [0, 1, 2]
    .map((n) => `<span style="display:block;margin-left:${(n * 46 + i * 30) % 120}px">${LINE.repeat(4)}</span>`)
    .join('');
});

/* ── Reveal ───────────────────────────────────────────────────────────── */
if (!reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-armed');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  window.addEventListener('scroll', () => {
    if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 8) return;
    document.querySelectorAll('.reveal:not(.is-in)').forEach((el) => el.classList.add('is-in'));
  }, { passive: true });
} else {
  document.documentElement.classList.add('no-anim');
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
}

/* ── Countdown ────────────────────────────────────────────────────────── */
const target = new Date('2027-09-04T15:00:00+01:00').getTime();
const out = Object.fromEntries(['days', 'hours', 'minutes', 'seconds'].map((k) => [k, $(`[data-count="${k}"]`)]));
const pad = (n) => String(n).padStart(2, '0');
const tick = () => {
  const left = Math.max(0, target - Date.now());
  out.days.textContent = String(Math.floor(left / 86_400_000));
  out.hours.textContent = pad(Math.floor((left / 3_600_000) % 24));
  out.minutes.textContent = pad(Math.floor((left / 60_000) % 60));
  out.seconds.textContent = pad(Math.floor((left / 1000) % 60));
};
tick();
window.setInterval(tick, 1000);
