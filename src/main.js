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

/* ── Reveal ─────────────────────────────────────────────────────────────
   Starts only once the cover has gone, so the heart and the envelope inside
   the page are not drawn and opened unseen behind it. */
function startReveal() {
  if (reduceMotion || !('IntersectionObserver' in window)) {
    document.documentElement.classList.add('no-anim');
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
    return;
  }
  document.documentElement.classList.add('js-armed');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  window.addEventListener('scroll', () => {
    if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 8) return;
    document.querySelectorAll('.reveal:not(.is-in)').forEach((el) => el.classList.add('is-in'));
  }, { passive: true });
}

/* ── Cover ────────────────────────────────────────────────────────────────
   The seal pops, the flap swings open behind the letter, the letter rises
   with the names, and the cover lifts away. */
const cover = $('#cover');
const sealButton = $('#open-invitation');
document.body.classList.add('is-locked');

function finish() {
  cover.hidden = true;
  document.body.classList.remove('is-locked');
  $('#main').focus({ preventScroll: true });
  startReveal();
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open() {
  sealButton.disabled = true;
  if (reduceMotion) {
    await cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).finished;
    finish();
    return;
  }
  sealButton.style.animation = 'none';
  cover.querySelectorAll('.cover__for, .cover__hint').forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }));
  await sealButton.animate([
    { transform: 'translate(-50%, -58%) rotate(10deg) scale(1)', opacity: 1 },
    { transform: 'translate(-50%, -58%) rotate(-8deg) scale(1.22)', opacity: 1, offset: 0.4 },
    { transform: 'translate(-50%, 40%) rotate(-40deg) scale(0.7)', opacity: 0 },
  ], { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' }).finished;
  const flap = $('.sealed__flap');
  await flap.animate([
    { transform: 'rotateX(0deg)', zIndex: 3 },
    { transform: 'rotateX(90deg)', zIndex: 3, offset: 0.5 },
    { transform: 'rotateX(90deg)', zIndex: 0, offset: 0.51 },
    { transform: 'rotateX(180deg)', zIndex: 0 },
  ], { duration: 620, easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'forwards' }).finished;
  await $('.sealed__letter').animate(
    [{ transform: 'translateY(0)' }, { transform: 'translateY(-62%)' }],
    { duration: 900, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)', fill: 'forwards' },
  ).finished;
  await wait(500);
  $('#sealed').animate(
    [{ transform: 'rotate(-2deg) scale(1)' }, { transform: 'rotate(0deg) scale(1.08) translateY(-20px)' }],
    { duration: 800, easing: 'ease-in', fill: 'forwards' },
  );
  await cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, easing: 'ease-in', fill: 'forwards' }).finished;
  finish();
}
sealButton.addEventListener('click', open);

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
