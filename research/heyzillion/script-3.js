
/* Built for Impact — plain in-flow content now, not a fixed-overlay scroll-jack. That pattern
   (pin the section, fade its opacity via a hand-computed scroll-distance state machine,
   intercept wheel events to fake internal scrolling) needed four separate rounds of bug fixes
   this project to get even approximately right, and the failure mode was bad: a fast scroll
   could skip the whole section. Real content the visitor is meant to actually read — five
   project cases — shouldn't depend on that much fragile machinery just to be scrollable.
   Letting it flow normally removes the entire class of bug; the CSS margin-top on
   `.impact-section` (see stylesheet) is the only thing keeping it from entering the viewport
   before AI Systems' own fade-out is mostly done, and unlike the old pixel-perfect state
   machine, being off by a few px there is cosmetically harmless, not a functional bug.
   All that's left to do in JS is a tasteful reveal-on-scroll for the cards themselves. */
(function initImpactReveal() {
  var items = document.querySelectorAll('.impact-item');
  if (!items.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  items.forEach(function (el, i) {
    el.style.transitionDelay = Math.min(i, 3) * 80 + 'ms'; // stagger the first row only
    io.observe(el);
  });
})();

