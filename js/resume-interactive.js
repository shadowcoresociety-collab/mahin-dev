/* ── js/resume-interactive.js ──
   Interactive Stage 02 experience cards:
   - Click any card to open inspector modal
   - Prev/Next navigation within modal
   - Scroll progress bar
   - Index rail quick jump
   - Uses ONLY existing data attributes (data-index), no hardcoded data
 */
(function () {
  'use strict';

  const cards = Array.from(document.querySelectorAll('#experience-section .resume-wrap'));
  const modal = document.getElementById('resume-modal');
  const modalClose = modal.querySelector('.resume-modal-close');
  const modalPrev = modal.querySelector('.resume-modal-prev');
  const modalNext = modal.querySelector('.resume-modal-next');
  const modalDate = modal.querySelector('.resume-modal-date');
  const modalRole = modal.querySelector('.resume-modal-role');
  const modalOrg = modal.querySelector('.resume-modal-org');
  const modalDesc = modal.querySelector('.resume-modal-desc');
  let currentIndex = 0;

  function buildCardData() {
    return cards.map((card, i) => ({
      index: i,
      el: card,
      date: card.querySelector('.date') ? card.querySelector('.date').textContent.trim() : '',
      role: card.querySelector('h2') ? card.querySelector('h2').textContent.trim() : '',
      org: card.querySelector('.position') ? card.querySelector('.position').textContent.trim() : '',
      desc: card.querySelector('p') ? card.querySelector('p').textContent.trim() : '',
    }));
  }

  const cardsData = buildCardData();

  function renderCards() {
    cardsData.forEach((c, i) => {
      c.el.style.display = '';
      c.el.classList.toggle('selected', i === currentIndex);
    });
  }

  function openModal(index) {
    if (index < 0 || index >= cardsData.length) return;
    currentIndex = index;
    const c = cardsData[currentIndex];
    modalDate.textContent = c.date;
    modalRole.textContent = c.role;
    modalOrg.textContent = c.org;
    modalDesc.textContent = c.desc;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function goTo(index) {
    currentIndex = (index + cardsData.length) % cardsData.length;
    const c = cardsData[currentIndex];
    modalDate.textContent = c.date;
    modalRole.textContent = c.role;
    modalOrg.textContent = c.org;
    modalDesc.textContent = c.desc;
  }

  cardsData.forEach((c) => {
    c.el.addEventListener('click', () => openModal(c.index));
  });

  modalClose.addEventListener('click', closeModal);
  modalPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    goTo(currentIndex - 1);
  });
  modalNext.addEventListener('click', (e) => {
    e.stopPropagation();
    goTo(currentIndex + 1);
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight') goTo(currentIndex + 1);
    if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
  });

  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const winHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (window.scrollY / winHeight) * 100 || 0;
    progressBar.style.width = scrolled + '%';
  });
})();
