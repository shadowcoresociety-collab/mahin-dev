/* ── js/resume-interactive.js ──
   Interactive experience gallery controller for resume.html.
   Features:
   - Filter chips (All / Present / Ongoing)
   - Search/filter by role, org, description
   - Density toggle (Compact / Detailed)
   - Inspector drawer/modal with Prev / Next / Esc
   - Scroll progress bar
   - Index rail quick jump
   - Uses ONLY existing data (no new cards or fields).
 */
(function () {
  'use strict';

  // ── Card data extracted from DOM (no hardcoding) ──
  const cards = Array.from(document.querySelectorAll('#experience-section .resume-wrap'));
  const cardsData = cards.map((card, i) => ({
    el: card,
    index: i,
    date: card.querySelector('.date') ? card.querySelector('.date').textContent.trim() : '',
    role: card.querySelector('h2') ? card.querySelector('h2').textContent.trim() : '',
    org: card.querySelector('.position') ? card.querySelector('.position').textContent.trim() : '',
    desc: card.querySelector('p.mt-4') ? card.querySelector('p.mt-4').textContent.trim() : '',
  }));

  // ── State ──
  let state = {
    filter: 'all',
    search: '',
    density: 'detailed',
    activeIndex: 0,
  };

  // ── Helpers ──
  function isPresent(cardData) {
    const d = cardData.date.toLowerCase();
    return d.includes('present') || d.includes('ongoing');
  }

  function matchesSearch(cardData, query) {
    const q = query.toLowerCase();
    return (
      cardData.role.toLowerCase().includes(q) ||
      cardData.org.toLowerCase().includes(q) ||
      cardData.desc.toLowerCase().includes(q) ||
      cardData.date.toLowerCase().includes(q)
    );
  }

  // ── Render cards ──
  function renderCards() {
    const grid = document.getElementById('cert-grid') || document.querySelector('#experience-section .row');
    // Don't re-render DOM; just toggle visibility/classes on existing cards
    cardsData.forEach((c, i) => {
      const passesFilter =
        state.filter === 'all' ||
        (state.filter === 'present' && isPresent(c)) ||
        (state.filter === 'ongoing' && isPresent(c));
      const passesSearch = matchesSearch(c, state.search);
      const show = passesFilter && passesSearch;

      c.el.style.display = show ? '' : 'none';
      c.el.classList.toggle('selected', i === state.activeIndex && show);

      // Apply density
      if (state.density === 'compact') {
        document.body.classList.add('compact-mode');
      } else {
        document.body.classList.remove('compact-mode');
      }
    });
  }

  // ── Update index rail ──
  function updateIndexRail() {
    const items = document.querySelectorAll('#index-rail .index-rail-item');
    items.forEach((item, i) => {
      item.classList.toggle('active', i === state.activeIndex && isCardVisible(i));
    });
  }

  function isCardVisible(index) {
    const card = cardsData[index];
    if (!card) return false;
    return card.el.style.display !== 'none';
  }

  function updateVisibleIndexRail() {
    // Set active to first visible card
    const visibleIdx = cardsData.findIndex((c, i) => isCardVisible(i));
    if (visibleIdx >= 0) {
      state.activeIndex = visibleIdx;
    }
    updateIndexRail();
  }

  // ── Lightbox / Inspector modal ──
  const modal = document.getElementById('resume-modal');
  const modalDate = modal.querySelector('.resume-modal-date');
  const modalRole = modal.querySelector('.resume-modal-role');
  const modalOrg = modal.querySelector('.resume-modal-org');
  const modalDesc = modal.querySelector('.resume-modal-desc');

  function openModal(index) {
    const c = cardsData[index];
    if (!c) return;
    state.activeIndex = index;
    modalDate.textContent = c.date;
    modalRole.textContent = c.role;
    modalOrg.textContent = c.org;
    modalDesc.textContent = c.desc;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    updateIndexRail();
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function goTo(relative) {
    let next = state.activeIndex + relative;
    // Wrap around only visible cards
    const visibleIndices = cardsData
      .map((c, i) => ({ idx: i, visible: isCardVisible(i) }))
      .filter(x => x.visible)
      .map(x => x.idx);
    if (visibleIndices.length === 0) return;
    const currentPos = visibleIndices.indexOf(state.activeIndex);
    let newPos = (currentPos + relative + visibleIndices.length) % visibleIndices.length;
    openModal(visibleIndices[newPos]);
  }

  // ── Scroll progress ──
  function updateScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    const winHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (window.scrollY / winHeight) * 100 || 0;
    bar.style.width = scrolled + '%';
  }

  // ── Event listeners ──
  document.addEventListener('DOMContentLoaded', () => {
    renderCards();
    updateIndexRail();
    updateScrollProgress();

    // Filter chips
    document.querySelectorAll('.status-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.status-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        state.filter = pill.dataset.filter;
        renderCards();
        updateVisibleIndexRail();
      });
    });

    // Search input
    const searchInput = document.getElementById('exp-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.search = e.target.value;
        renderCards();
        updateVisibleIndexRail();
      });
    }

    // Density toggle
    document.querySelectorAll('.density-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.density-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.density = btn.dataset.density;
        renderCards();
      });
    });

    // Card click → open modal
    cardsData.forEach((c) => {
      c.el.addEventListener('click', () => {
        openModal(c.index);
      });
    });

    // Modal nav
    const modalPrev = modal.querySelector('.resume-modal-prev');
    const modalNext = modal.querySelector('.resume-modal-next');
    const modalClose = modal.querySelector('.resume-modal-close');

    modalClose.addEventListener('click', closeModal);
    modalPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      goTo(-1);
    });
    modalNext.addEventListener('click', (e) => {
      e.stopPropagation();
      goTo(1);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowRight') goTo(1);
      if (e.key === 'ArrowLeft') goTo(-1);
    });

    // Index rail click
    document.querySelectorAll('.index-rail-item').forEach((item, i) => {
      item.addEventListener('click', () => {
        openModal(i);
      });
    });

    // Scroll progress
    window.addEventListener('scroll', updateScrollProgress);
  });

})();
