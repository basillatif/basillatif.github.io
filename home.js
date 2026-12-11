// Homepage motion: rotating headline, scroll reveals, count-ups,
// cursor spotlight, card tilt, and a seamless logo marquee.
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---- Rotating headline word ----
  var words = document.querySelectorAll('.rotator-word');
  if (words.length > 1 && !reduceMotion) {
    var i = 0;
    setInterval(function () {
      var current = words[i];
      i = (i + 1) % words.length;
      var next = words[i];
      current.classList.remove('is-active');
      current.classList.add('is-leaving');
      next.classList.remove('is-leaving');
      next.classList.add('is-active');
      setTimeout(function () { current.classList.remove('is-leaving'); }, 500);
    }, 2600);
  }

  // ---- Seamless marquee: duplicate the logo set once ----
  var track = document.querySelector('.marquee-track');
  if (track && !reduceMotion) {
    Array.prototype.forEach.call(track.children, function (img) {
      var clone = img.cloneNode(true);
      clone.alt = '';
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  }

  // ---- Count-up numbers ----
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion || !target) { el.textContent = target + suffix; return; }
    var start = null;
    var duration = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(eased * target) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
    // Guarantee the final value even if animation frames are throttled.
    setTimeout(function () { el.textContent = target + suffix; }, duration + 400);
  }

  // ---- Scroll reveals (staggered per group) ----
  var revealables = document.querySelectorAll('.reveal');
  var groups = new Map();
  Array.prototype.forEach.call(revealables, function (el) {
    var siblings = groups.get(el.parentNode) || 0;
    el.style.setProperty('--d', (siblings * 0.09) + 's');
    groups.set(el.parentNode, siblings + 1);
  });

  // Reveal anything that has entered the viewport or been scrolled past,
  // so fast scrolls and anchor jumps never leave a section invisible.
  var pending = Array.prototype.slice.call(revealables);
  function reveal(el) {
    el.classList.add('in');
    var num = el.querySelector('[data-count]');
    if (num) countUp(num);
  }
  function checkReveals() {
    var limit = window.innerHeight * 0.92;
    pending = pending.filter(function (el) {
      if (el.getBoundingClientRect().top < limit) { reveal(el); return false; }
      return true;
    });
    if (!pending.length) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; checkReveals(); });
  }

  if (reduceMotion) {
    pending.forEach(reveal);
  } else {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    checkReveals();
  }

  if (reduceMotion || !finePointer) return;

  // ---- Cursor spotlight in hero ----
  var hero = document.querySelector('.h-hero');
  var spot = document.querySelector('.spotlight');
  if (hero && spot) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      spot.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      spot.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  // ---- Card tilt + glow follow ----
  document.querySelectorAll('[data-tilt]').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--px', (x * 100) + '%');
      card.style.setProperty('--py', (y * 100) + '%');
      card.style.transform = 'rotateX(' + ((0.5 - y) * 6) + 'deg) rotateY(' + ((x - 0.5) * 8) + 'deg) translateY(-4px)';
    });
    card.addEventListener('pointerleave', function () {
      card.style.transform = '';
    });
  });
})();
