'use strict';

/* ===========================
   Gallery Init
   ===========================
   Chiamato da ogni pagina progetto con un array di immagini.

   Ogni immagine è un oggetto:
     { src: 'path/to/image.jpg', alt: 'Descrizione' }

   Layout pattern ciclico (12 colonne):
     wide  → 12 col, panoramica
     half  →  6 col, affiancate (2 per riga)
     half  →  6 col
     big   →  7 col + tall → 5 col
     third →  4 col (3 per riga)
     third →  4 col
     third →  4 col
   =========================== */

const LAYOUT_PATTERN = [
  'wide',
  'half', 'half',
  'big',  'tall',
  'third', 'third', 'third',
];

function initGallery(images) {
  const grid = document.getElementById('galleryGrid');
  if (!grid || !Array.isArray(images) || !images.length) return;

  images.forEach((img, i) => {
    const layoutClass = LAYOUT_PATTERN[i % LAYOUT_PATTERN.length];

    const item = document.createElement('div');
    item.className = 'gallery-item gallery-item--' + layoutClass;
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', 'Apri immagine ' + (i + 1));

    const picture = document.createElement('img');
    picture.src      = img.src;
    picture.alt      = img.alt || '';
    picture.loading  = 'eager';
    picture.decoding = 'async';

    item.appendChild(picture);

    item.addEventListener('click', () => openLightbox(i));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(i);
      }
    });

    grid.appendChild(item);
  });

  initLightbox(images);
}

/* ===========================
   Lightbox
   =========================== */
let _images  = [];
let _current = 0;

function initLightbox(images) {
  _images = images;

  const lb        = document.getElementById('lightbox');
  const closeBtn  = document.getElementById('lightboxClose');
  const prevBtn   = document.getElementById('lightboxPrev');
  const nextBtn   = document.getElementById('lightboxNext');

  if (!lb) return;

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click',  () => navigate(-1));
  nextBtn.addEventListener('click',  () => navigate(1));

  // Close on backdrop click
  lb.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('active')) return;
    switch (e.key) {
      case 'Escape':      closeLightbox(); break;
      case 'ArrowLeft':   navigate(-1);   break;
      case 'ArrowRight':  navigate(1);    break;
    }
  });

  // Touch swipe support
  let touchStartX = 0;
  lb.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) navigate(dx < 0 ? 1 : -1);
  }, { passive: true });
}

function openLightbox(index) {
  _current = index;
  renderLightboxImage();

  const lb = document.getElementById('lightbox');
  lb.classList.add('active');
  lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  document.getElementById('lightboxClose').focus();
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  lb.classList.remove('active');
  lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function navigate(direction) {
  _current = (_current + direction + _images.length) % _images.length;
  renderLightboxImage();
}

function renderLightboxImage() {
  const img     = document.getElementById('lightboxImg');
  const counter = document.getElementById('lightboxCounter');
  const item    = _images[_current];

  // Fade trick
  img.style.opacity = '0';
  img.onload = () => { img.style.opacity = '1'; };
  img.style.transition = 'opacity 0.25s ease';

  img.src = item.src;
  img.alt = item.alt || '';

  counter.textContent = (_current + 1) + ' / ' + _images.length;
}
