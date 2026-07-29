(() => {
  'use strict';

  /* ============================================
     Data
     Swap `src` for your own images — everything
     else (filters, lightbox, frame IDs) adapts
     automatically to whatever is in this array.
     ============================================ */
  const PHOTOS = [
    { id: 1,  category: 'nature',   title: 'Ridge Line',       location: 'Dolomites, Italy',      src: 'https://picsum.photos/seed/ridge-line/1200/1500',   thumb: 'https://picsum.photos/seed/ridge-line/700/900' },
    { id: 2,  category: 'urban',    title: 'Glass & Steel',    location: 'Chicago, USA',           src: 'https://picsum.photos/seed/glass-steel/1200/1500',  thumb: 'https://picsum.photos/seed/glass-steel/700/900' },
    { id: 3,  category: 'portrait', title: 'Quiet Light',      location: 'Studio 4, Lisbon',        src: 'https://picsum.photos/seed/quiet-light/1200/1500',  thumb: 'https://picsum.photos/seed/quiet-light/700/900' },
    { id: 4,  category: 'travel',   title: 'Market Morning',   location: 'Marrakech, Morocco',      src: 'https://picsum.photos/seed/market-morning/1200/1500', thumb: 'https://picsum.photos/seed/market-morning/700/900' },
    { id: 5,  category: 'nature',   title: 'Low Tide',         location: 'Lofoten, Norway',         src: 'https://picsum.photos/seed/low-tide/1200/1500',      thumb: 'https://picsum.photos/seed/low-tide/700/900' },
    { id: 6,  category: 'urban',    title: 'Night Platform',   location: 'Tokyo, Japan',            src: 'https://picsum.photos/seed/night-platform/1200/1500', thumb: 'https://picsum.photos/seed/night-platform/700/900' },
    { id: 7,  category: 'portrait', title: 'Half Turn',        location: 'Studio 4, Lisbon',        src: 'https://picsum.photos/seed/half-turn/1200/1500',      thumb: 'https://picsum.photos/seed/half-turn/700/900' },
    { id: 8,  category: 'travel',   title: 'Terracotta Steps', location: 'Chefchaouen, Morocco',    src: 'https://picsum.photos/seed/terracotta-steps/1200/1500', thumb: 'https://picsum.photos/seed/terracotta-steps/700/900' },
    { id: 9,  category: 'nature',   title: 'Fog Break',        location: 'Sequoia NP, USA',         src: 'https://picsum.photos/seed/fog-break/1200/1500',     thumb: 'https://picsum.photos/seed/fog-break/700/900' },
    { id: 10, category: 'urban',    title: 'Overpass',         location: 'Seoul, South Korea',      src: 'https://picsum.photos/seed/overpass/1200/1500',      thumb: 'https://picsum.photos/seed/overpass/700/900' },
    { id: 11, category: 'portrait', title: 'Window Seat',      location: 'Kyoto, Japan',            src: 'https://picsum.photos/seed/window-seat/1200/1500',   thumb: 'https://picsum.photos/seed/window-seat/700/900' },
    { id: 12, category: 'travel',   title: 'Salt Flats',       location: 'Uyuni, Bolivia',          src: 'https://picsum.photos/seed/salt-flats/1200/1500',    thumb: 'https://picsum.photos/seed/salt-flats/700/900' },
  ];

  const frameId = n => `F-${String(n).padStart(3, '0')}`;

  /* ============================================
     State
     ============================================ */
  let currentFilter = 'all';
  let visible = PHOTOS.slice();   // photos matching currentFilter, in order
  let activeIndex = 0;            // index within `visible` shown in lightbox

  /* ============================================
     DOM refs
     ============================================ */
  const gallery = document.getElementById('gallery');
  const emptyState = document.getElementById('emptyState');
  const totalCountEl = document.getElementById('totalCount');
  const visibleCountEl = document.getElementById('visibleCount');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));

  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxFrameId = document.getElementById('lightboxFrameId');
  const lightboxProgress = document.getElementById('lightboxProgress');
  const lightboxDots = document.getElementById('lightboxDots');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  /* ============================================
     Render grid
     ============================================ */
  function renderGallery() {
    gallery.innerHTML = '';

    visible = currentFilter === 'all'
      ? PHOTOS.slice()
      : PHOTOS.filter(p => p.category === currentFilter);

    emptyState.hidden = visible.length !== 0;
    visibleCountEl.textContent = visible.length;

    visible.forEach((photo, i) => {
      const frame = document.createElement('button');
      frame.type = 'button';
      frame.className = 'frame';
      frame.style.animationDelay = `${Math.min(i * 45, 400)}ms`;
      frame.setAttribute('aria-label', `Open ${photo.title}`);
      frame.dataset.index = i;

      frame.innerHTML = `
        <span class="frame-id">${frameId(photo.id)}</span>
        <span class="frame-expand" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14">
            <path d="M9 4H4v5M20 9V4h-5M4 15v5h5M15 20h5v-5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <img src="${photo.thumb}" alt="${photo.title} — ${photo.location}" loading="lazy">
        <span class="frame-overlay">
          <h3>${photo.title}</h3>
          <p>${photo.location}</p>
        </span>
      `;

      frame.addEventListener('click', () => openLightbox(i));
      gallery.appendChild(frame);
    });
  }

  function renderCounts() {
    totalCountEl.textContent = PHOTOS.length;
    filterBtns.forEach(btn => {
      const key = btn.dataset.filter;
      const n = key === 'all' ? PHOTOS.length : PHOTOS.filter(p => p.category === key).length;
      const countEl = btn.querySelector('.count');
      if (countEl) countEl.textContent = ` (${n})`;
    });
  }

  /* ============================================
     Filters
     ============================================ */
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.toggle('is-active', b === btn));
      renderGallery();
    });
  });

  /* ============================================
     Lightbox
     ============================================ */
  function buildDots() {
    lightboxDots.innerHTML = '';
    visible.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `Go to frame ${i + 1}`);
      dot.addEventListener('click', () => showFrame(i));
      lightboxDots.appendChild(dot);
    });
  }

  function showFrame(index) {
    activeIndex = (index + visible.length) % visible.length;
    const photo = visible[activeIndex];

    lightboxImage.src = photo.src;
    lightboxImage.alt = `${photo.title} — ${photo.location}`;
    lightboxTitle.textContent = photo.title;
    lightboxMeta.textContent = `${capitalize(photo.category)} — ${photo.location}`;
    lightboxFrameId.textContent = frameId(photo.id);
    lightboxProgress.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`;

    Array.from(lightboxDots.children).forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeIndex);
    });
  }

  function openLightbox(index) {
    buildDots();
    showFrame(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxBackdrop.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => showFrame(activeIndex - 1));
  lightboxNext.addEventListener('click', () => showFrame(activeIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showFrame(activeIndex - 1);
    if (e.key === 'ArrowRight') showFrame(activeIndex + 1);
  });

  /* Swipe support for touch devices */
  let touchStartX = 0;
  const stage = document.querySelector('.lightbox-stage');
  stage.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  stage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) < 40) return;
    dx > 0 ? showFrame(activeIndex - 1) : showFrame(activeIndex + 1);
  }, { passive: true });

  /* ============================================
     Init
     ============================================ */
  renderCounts();
  renderGallery();
})();
