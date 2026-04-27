'use strict';

/* ===========================
   Nav — shrink on scroll
   =========================== */
(function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ===========================
   Custom Cursor
   =========================== */
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const ring   = document.getElementById('cursorRing');
  if (!cursor || !ring) return;

  // Only activate on devices that support hover
  const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!mq.matches) return;

  let mouseX = -100, mouseY = -100;
  let ringX  = -100, ringY  = -100;
  let rafId;

  const lerp = (a, b, t) => a + (b - a) * t;

  function tick() {
    ringX = lerp(ringX, mouseX, 0.12);
    ringY = lerp(ringY, mouseY, 0.12);

    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
    ring.style.left   = ringX  + 'px';
    ring.style.top    = ringY  + 'px';

    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  document.addEventListener('mousedown', () => {
    cursor.classList.add('cursor--expand');
  });

  document.addEventListener('mouseup', () => {
    cursor.classList.remove('cursor--expand');
  });

  // Expand ring on interactive elements
  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('a, button, [data-cursor-expand]');
    if (target) {
      cursor.classList.add('cursor--expand');
      ring.classList.add('cursor-ring--expand');
    }
  });

  document.addEventListener('mouseout', (e) => {
    const target = e.target.closest('a, button, [data-cursor-expand]');
    if (target) {
      cursor.classList.remove('cursor--expand');
      ring.classList.remove('cursor-ring--expand');
    }
  });

  // Hide when leaving window
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    ring.style.opacity   = '0';
  });

  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
    ring.style.opacity   = '1';
  });

  tick();
})();

/* ===========================
   Scroll Reveal (Intersection Observer)
   =========================== */
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  // rootMargin positivo in basso = il trigger scatta 200px PRIMA
  // che l'elemento entri nella viewport, così l'animazione è già
  // completata quando l'utente ci arriva
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px 200px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
})();

/* ===========================
   Image Preloader
   Carica in background tutte le immagini trovate
   nel DOM (background-image CSS + <img>) così
   sono già in cache prima che l'utente scrolli.
   =========================== */
(function preloadImages() {
  // Aspetta che la pagina sia completamente caricata
  // per non competere con le risorse critiche
  window.addEventListener('load', () => {
    // Raccoglie src da tutti i tag <img> (anche nascosti)
    const imgSrcs = Array.from(document.querySelectorAll('img[src]'))
      .map((el) => el.src);

    // Raccoglie url() da background-image inline (style="...")
    const bgSrcs = Array.from(document.querySelectorAll('[style*="background-image"]'))
      .map((el) => {
        const match = el.style.backgroundImage.match(/url\(['"]?([^'"]+)['"]?\)/);
        return match ? new URL(match[1], location.href).href : null;
      })
      .filter(Boolean);

    // Unifica e deduplica
    const allSrcs = [...new Set([...imgSrcs, ...bgSrcs])];

    // Precarica in background con bassa priorità
    allSrcs.forEach((src) => {
      const img = new Image();
      img.fetchPriority = 'low';
      img.src = src;
    });
  });
})();
