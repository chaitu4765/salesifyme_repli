
/* See the "Premium text reveal" stylesheet above for the full rationale.
   Runs after the footer (and therefore after every target heading) exists in
   the DOM, so it needs no DOMContentLoaded wait of its own. */
(function initHeadingReveal() {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var headings = document.querySelectorAll('.hero-heading, .impact-h2, .testi-h2, .final-cta-heading');
  if (reduceMotion || !('IntersectionObserver' in window) || !headings.length) return;

  function splitIntoLines(heading) {
    if (heading.dataset.rlSplit) return; // idempotent — never re-split
    heading.dataset.rlSplit = '1';

    /* Step 1: wrap each run of text into inline-block word spans, keeping any
       existing element (the gradient accent spans, or a manual <br>) as its
       own atomic unit in place, and preserving whitespace exactly as
       authored — no space is added where the source had none (e.g. the
       "Era" + "." accent span in the hero stay glued together). */
    var originalNodes = Array.prototype.slice.call(heading.childNodes);
    var work = document.createDocumentFragment();
    originalNodes.forEach(function (node) {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).filter(function (s) { return s.length; }).forEach(function (part) {
          if (/^\s+$/.test(part)) {
            work.appendChild(document.createTextNode(part));
          } else {
            var span = document.createElement('span');
            span.className = 'rl-word';
            span.textContent = part;
            work.appendChild(span);
          }
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.tagName !== 'BR') node.classList.add('rl-word');
        work.appendChild(node);
      }
    });
    heading.innerHTML = '';
    heading.appendChild(work);

    /* Step 2: now that the words are real inline-block boxes, measure which
       visual line each one actually landed on (offsetTop) and regroup them
       into per-line mask wrappers. A <br> did its job forcing the layout
       above and is dropped now — the line break it caused is already baked
       into the offsetTop values, and going forward it's expressed structurally
       as separate .rl-line blocks instead.

       Measurement and mutation are kept as two separate passes on purpose:
       offsetTop forces a synchronous layout, and reparenting a word out of
       `heading` mid-loop reflows every word still left in it (removing the
       first word lets the rest slide left/up to fill the gap) — reading
       offsetTop live during that same loop was measuring an increasingly
       stale layout and collapsed everything onto one line. Recording all the
       tops up front, before anything moves, avoids that entirely. */
    var flatNodes = Array.prototype.slice.call(heading.childNodes);
    var tops = flatNodes.map(function (node) {
      var isWord = node.nodeType === Node.ELEMENT_NODE && node.classList.contains('rl-word');
      return isWord ? node.offsetTop : null;
    });

    var rebuilt = document.createDocumentFragment();
    var currentInner = null, currentTop = null;
    flatNodes.forEach(function (node, i) {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR') return;
      var top = tops[i];
      if (top !== null) {
        if (currentTop === null || Math.abs(top - currentTop) > 2) {
          currentTop = top;
          var line = document.createElement('span');
          line.className = 'rl-line';
          currentInner = document.createElement('span');
          currentInner.className = 'rl-line-inner';
          line.appendChild(currentInner);
          rebuilt.appendChild(line);
        }
        currentInner.appendChild(node);
      } else if (currentInner) {
        currentInner.appendChild(node);
      } else {
        rebuilt.appendChild(node);
      }
    });
    heading.innerHTML = '';
    heading.appendChild(rebuilt);

    heading.querySelectorAll('.rl-line-inner').forEach(function (inner, i) {
      inner.style.transitionDelay = (i * 90) + 'ms';
    });
  }

  function reveal(heading) {
    heading.classList.add('rl-in');
    heading.querySelectorAll('.accent, .impact-accent, .testi-accent').forEach(function (el) {
      el.classList.add('sweep-in');
    });
  }

  headings.forEach(function (h) { splitIntoLines(h); });

  /* Hero: split immediately (invisible anyway — the whole .hero starts at
     opacity:0), then reveal at the exact same moment the existing load timer
     already fades the hero container in, rather than adding a second
     independent trigger for the same element. */
  var hero = document.querySelector('.hero-heading');
  if (hero) {
    window.addEventListener('load', function () {
      setTimeout(function () { reveal(hero); }, 2300);
    });
  }

  /* Everything else: normal in-flow content, reveal once on first scroll into view. */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        reveal(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.impact-h2, .testi-h2, .final-cta-heading').forEach(function (t) { io.observe(t); });
})();
