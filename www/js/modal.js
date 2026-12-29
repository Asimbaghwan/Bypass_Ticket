/** Simple modal dialog helpers for the static `.modal-overlay` elements. */

const openStack = [];

export function openModal(modal) {
  if (!modal) return;
  if (!openStack.includes(modal)) openStack.push(modal);
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => modal.classList.add('is-open'));
  const focusTarget = modal.querySelector('[autofocus], input:not([type="hidden"]), select, textarea, button');
  if (focusTarget) {
    window.setTimeout(() => {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch {
        /* ignore focus failures */
      }
    }, 60);
  }
}

export function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  window.setTimeout(() => modal.classList.add('hidden'), 140);
  const index = openStack.indexOf(modal);
  if (index >= 0) openStack.splice(index, 1);
  if (!openStack.length) document.body.classList.remove('modal-open');
}

export function toggleModal(modal) {
  if (!modal) return;
  if (modal.classList.contains('hidden')) openModal(modal);
  else closeModal(modal);
}

export function anyModalOpen() {
  return openStack.length > 0;
}

export function setupModals() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const closeButton = target.closest('[data-close-modal]');
    if (closeButton) {
      const modal = closeButton.closest('.modal-overlay');
      if (modal) closeModal(modal);
      return;
    }
    if (target.classList.contains('modal-overlay')) {
      closeModal(target);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !openStack.length) return;
    const top = openStack[openStack.length - 1];
    closeModal(top);
  });
}
