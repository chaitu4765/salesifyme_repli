
/* Reveal hero copy once the brain has finished forming (WAIT 0.3s + CONV 2.0s intro) */
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('hero').classList.add('is-visible'), 2300);
});
/* Fade the hero out as the visitor scrolls the brain into its next phase */
const heroAiLayer = document.getElementById('heroAiLayer');
window.addEventListener('scroll', () => {
  const hero = document.getElementById('hero');
  /* Anchor to #scroll-space's own extent, not the full document — sections added
     after it (e.g. Built for Impact) must not dilute the WebGL scroll-jack timing. */
  const scrollSpaceEl = document.getElementById('scroll-space');
  const maxScroll = scrollSpaceEl
    ? scrollSpaceEl.offsetTop + scrollSpaceEl.offsetHeight - window.innerHeight
    : document.documentElement.scrollHeight - window.innerHeight;
  if(maxScroll < 100) return;
  const sr = Math.min(1, window.scrollY / maxScroll);
  const fade = 1 - Math.min(1, sr / 0.1159); /* rescaled ×1.054 alongside raw1 in tick() below — see its comment */
  hero.style.opacity = hero.classList.contains('is-visible') ? fade : 0;
  hero.style.transform = `translateY(${(1 - fade) * -18}px)`;
  heroAiLayer.style.opacity = hero.classList.contains('is-visible') ? fade : 0;
  /* See .hero-faded-out in <style> — once fully faded, also stop its content (and the AI
     card layer's) from silently eating clicks meant for whatever scrolls in underneath. */
  const heroFadedOut = fade < 0.02;
  hero.classList.toggle('hero-faded-out', heroFadedOut);
  heroAiLayer.classList.toggle('hero-faded-out', heroFadedOut);
}, { passive:true });

/* Magnetic hover on hero buttons */
document.querySelectorAll('.hero-btn').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    btn.style.transition = 'transform .12s ease-out';
    btn.style.transform = `translate(${x * 0.18}px, ${y * 0.35}px) scale(1.02)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transition = 'transform .5s cubic-bezier(.16,.8,.24,1)';
    btn.style.transform = 'translate(0,0) scale(1)';
  });
});

/* Subtle mouse parallax on floating AI cards (desktop only) */
(() => {
  const cards = document.querySelectorAll('.ai-card');
  if (!cards.length) return;
  let mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive:true });
  function parallaxTick(){
    requestAnimationFrame(parallaxTick);
    if (window.innerWidth <= 1024) return;
    tx += (mx - tx) * 0.06;
    ty += (my - ty) * 0.06;
    cards.forEach(c => {
      const depth = parseFloat(c.dataset.depth) || 12;
      c.style.transform = `translate3d(${tx * depth}px, ${ty * depth}px, 0)`;
    });
  }
  requestAnimationFrame(parallaxTick);
})();

/* ── Header nav ───────────────────────────────────────────────── */
const siteHeader = document.getElementById('site-header');
window.addEventListener('scroll', () => siteHeader.classList.toggle('scrolled', window.scrollY > 20), { passive:true });

document.querySelectorAll('.mega-wrap').forEach(wrap => {
  let closeTimer;
  const open  = () => { clearTimeout(closeTimer); wrap.classList.add('open'); };
  const close = () => { closeTimer = setTimeout(() => wrap.classList.remove('open'), 120); };
  wrap.addEventListener('mouseenter', open);
  wrap.addEventListener('mouseleave', close);
  const menu = wrap.querySelector('.mega-menu');
  if(menu){ menu.addEventListener('mouseenter', open); menu.addEventListener('mouseleave', close); }
});

const hamburger = document.getElementById('nav-hamburger');
const mobileNav = document.getElementById('mobile-nav');
function toggleMobileNav(force){
  const open = typeof force === 'boolean' ? force : !mobileNav.classList.contains('open');
  mobileNav.classList.toggle('open', open);
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
hamburger.addEventListener('click', () => toggleMobileNav());
mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMobileNav(false)));
const mobSvcToggle = document.getElementById('mob-svc-toggle');
if (mobSvcToggle) mobSvcToggle.addEventListener('click', () => {
  document.getElementById('mob-svc-list').classList.toggle('open');
});
const mobResToggle = document.getElementById('mob-res-toggle');
if (mobResToggle) mobResToggle.addEventListener('click', () => {
  document.getElementById('mob-res-list').classList.toggle('open');
});
