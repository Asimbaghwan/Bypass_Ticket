/**
 * Lightweight delegated tooltips for any element carrying `data-tip`.
 * Optional `data-tip-key` adds a keyboard-shortcut badge; `data-tip-pos`
 * supports "bottom" (default), "top" and "left".
 */
let tip = null;
let current = null;
let showTimer = 0;
let hideTimer = 0;

function ensureTip() {
  if (tip && tip.isConnected) return tip;
  tip = document.createElement('div');
  tip.id = 'appTooltip';
  tip.className = 'app-tooltip';
  tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);
  return tip;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function placeTip(target, node) {
  const rect = target.getBoundingClientRect();
  const box = node.getBoundingClientRect();
  const position = target.dataset.tipPos || 'bottom';
  const margin = 8;
  let left;
  let top;

  if (position === 'left') {
    left = rect.left - box.width - 10;
    top = rect.top + rect.height / 2 - box.height / 2;
    if (left < margin) {
      left = rect.right + 10;
    }
  } else {
    left = rect.left + rect.width / 2 - box.width / 2;
    if (position === 'top') {
      top = rect.top - box.height - 10;
    } else {
      top = rect.bottom + 10;
      if (top + box.height > window.innerHeight - margin) top = rect.top - box.height - 10;
    }
    if (top < margin) top = rect.bottom + 10;
  }
  left = clamp(left, margin, Math.max(margin, window.innerWidth - box.width - margin));
  top = clamp(top, margin, Math.max(margin, window.innerHeight - box.height - margin));
  node.style.left = `${Math.round(left)}px`;
  node.style.top = `${Math.round(top)}px`;
  node.dataset.pos = position === 'left' ? 'left' : top < rect.top ? 'top' : 'bottom';
}

function showTip(target, immediate = false) {
  if (!target || !target.isConnected) return;
  window.clearTimeout(showTimer);
  window.clearTimeout(hideTimer);
  const render = () => {
    if (!target.isConnected) return;
    const label = target.dataset.tip;
    if (!label) return;
    const node = ensureTip();
    node.replaceChildren();
    const text = document.createElement('span');
    text.className = 'app-tooltip-label';
    text.textContent = label;
    node.appendChild(text);
    const key = target.dataset.tipKey;
    if (key) {
      const kbd = document.createElement('kbd');
      kbd.className = 'app-tooltip-key';
      kbd.textContent = key;
      node.appendChild(kbd);
    }
    node.classList.add('is-visible');
    placeTip(target, node);
    current = target;
  };
  if (immediate) render();
  else showTimer = window.setTimeout(render, 180);
}

function hideTip(target) {
  window.clearTimeout(showTimer);
  if (target && current && target !== current) return;
  window.clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    if (tip) tip.classList.remove('is-visible');
    current = null;
  }, 40);
}

export function hideTooltip() {
  window.clearTimeout(showTimer);
  window.clearTimeout(hideTimer);
  if (tip) tip.classList.remove('is-visible');
  current = null;
}

function tipTarget(node) {
  return node && node.closest ? node.closest('[data-tip]') : null;
}

export function setupTooltips() {
  ensureTip();
  document.addEventListener('pointerover', (event) => {
    const target = tipTarget(event.target);
    if (!target || target === current) return;
    if (event.pointerType === 'touch') return;
    window.clearTimeout(hideTimer);
    showTip(target);
  });
  document.addEventListener('pointerout', (event) => {
    const target = tipTarget(event.target);
    if (!target) return;
    const related = event.relatedTarget;
    if (related && target.contains(related)) return;
    if (current === target) hideTip();
    else window.clearTimeout(showTimer);
  });
  document.addEventListener('focusin', (event) => {
    const target = tipTarget(event.target);
    if (target && target.matches(':focus-visible')) showTip(target, true);
  });
  document.addEventListener('focusout', () => hideTip());
  document.addEventListener('pointerdown', hideTooltip, true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideTooltip();
  });
  window.addEventListener('scroll', hideTooltip, true);
  window.addEventListener('resize', hideTooltip);
  document.addEventListener('click', (event) => {
    if (tipTarget(event.target)) hideTooltip();
  });
}
