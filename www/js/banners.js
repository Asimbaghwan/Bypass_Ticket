/** Non-blocking inline banners with optional progress bars and direct next actions. */
import { els } from './dom.js';

let sequence = 0;
const banners = new Map();

function ensureStack() {
  if (els.bannerStack && els.bannerStack.isConnected) return els.bannerStack;
  let stack = document.getElementById('bannerStack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'bannerStack';
    stack.className = 'banner-stack';
    stack.setAttribute('role', 'region');
    stack.setAttribute('aria-label', 'Notifications');
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  return stack;
}

function toneGlyph(tone) {
  switch (tone) {
    case 'success':
      return '✓';
    case 'warn':
      return '!';
    case 'error':
      return '✕';
    case 'progress':
      return '…';
    default:
      return 'i';
  }
}

function normalizeConfig(options) {
  const sticky = Boolean(options.sticky);
  const tone = options.tone || 'info';
  return {
    id: options.id || `banner-${++sequence}`,
    tone,
    message: String(options.message || ''),
    detail: options.detail ? String(options.detail) : '',
    actions: Array.isArray(options.actions) ? options.actions : [],
    progress:
      typeof options.progress === 'number' && Number.isFinite(options.progress)
        ? Math.max(0, Math.min(1, options.progress))
        : null,
    sticky,
    dismissible: options.dismissible !== false,
    duration: Number.isFinite(options.duration) ? options.duration : sticky ? 0 : 7000,
  };
}

function renderBanner(entry) {
  const { root, config } = entry;
  root.dataset.tone = config.tone;
  root.setAttribute('role', config.tone === 'error' ? 'alert' : 'status');

  const icon = document.createElement('span');
  icon.className = 'banner-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = toneGlyph(config.tone);

  const body = document.createElement('div');
  body.className = 'banner-body';
  const message = document.createElement('p');
  message.className = 'banner-message';
  message.textContent = config.message;
  body.appendChild(message);
  if (config.detail) {
    const detail = document.createElement('p');
    detail.className = 'banner-detail';
    detail.textContent = config.detail;
    body.appendChild(detail);
  }
  if (config.progress !== null || config.tone === 'progress') {
    const track = document.createElement('div');
    track.className = 'banner-progress';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    if (config.progress === null) {
      track.classList.add('is-indeterminate');
      track.setAttribute('aria-valuetext', 'Working');
    } else {
      const percent = Math.round(config.progress * 100);
      track.setAttribute('aria-valuenow', String(percent));
      const fill = document.createElement('span');
      fill.style.width = `${percent}%`;
      track.appendChild(fill);
    }
    body.appendChild(track);
  }
  root.replaceChildren(icon, body);

  if (config.actions.length) {
    const actions = document.createElement('div');
    actions.className = 'banner-actions';
    config.actions.forEach((action) => {
      if (!action || !action.label) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `banner-action${action.primary ? ' banner-action--primary' : ''}`;
      button.textContent = action.label;
      button.addEventListener('click', () => {
        if (typeof action.onClick === 'function') {
          try {
            action.onClick();
          } catch (error) {
            console.error('Banner action failed.', error);
          }
        }
        if (action.dismissOnClick !== false) dismissBanner(config.id);
      });
      actions.appendChild(button);
    });
    root.appendChild(actions);
  }

  if (config.dismissible) {
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'banner-close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';
    close.addEventListener('click', () => dismissBanner(config.id));
    root.appendChild(close);
  }
}

function scheduleDismiss(entry) {
  window.clearTimeout(entry.timer);
  entry.timer = 0;
  if (entry.config.sticky || !(entry.config.duration > 0)) return;
  entry.timer = window.setTimeout(() => dismissBanner(entry.config.id), entry.config.duration);
}

/**
 * Show (or update) an inline banner.
 * @param {{id?: string, tone?: 'info'|'success'|'warn'|'error'|'progress', message: string, detail?: string,
 *   actions?: Array<{label: string, primary?: boolean, dismissOnClick?: boolean, onClick?: () => void}>,
 *   progress?: number, sticky?: boolean, dismissible?: boolean, duration?: number}} options
 * @returns {string|null} the banner id
 */
export function showBanner(options) {
  if (!options || !options.message) return null;
  const config = normalizeConfig(options);
  const stack = ensureStack();
  let entry = banners.get(config.id);
  if (!entry) {
    // Replace any stale node that is still animating out with the same id.
    stack.querySelectorAll('[data-banner-id]').forEach((node) => {
      if (node.dataset.bannerId === config.id) node.remove();
    });
    const root = document.createElement('div');
    root.className = 'inline-banner';
    root.dataset.bannerId = config.id;
    stack.appendChild(root);
    entry = { root, timer: 0, config };
    banners.set(config.id, entry);
  } else {
    window.clearTimeout(entry.timer);
  }
  entry.config = config;
  renderBanner(entry);
  window.requestAnimationFrame(() => {
    if (entry.root.isConnected) entry.root.classList.add('is-visible');
  });
  scheduleDismiss(entry);
  return config.id;
}

/** Update the progress bar and/or message of an existing banner without rebuilding it. */
export function updateBannerProgress(id, progress, message) {
  const entry = banners.get(id);
  if (!entry) return;
  if (typeof progress === 'number' && Number.isFinite(progress)) {
    entry.config.progress = Math.max(0, Math.min(1, progress));
  }
  if (typeof message === 'string' && message) entry.config.message = message;
  const messageNode = entry.root.querySelector('.banner-message');
  if (messageNode) messageNode.textContent = entry.config.message;
  const track = entry.root.querySelector('.banner-progress');
  if (track) {
    track.classList.remove('is-indeterminate');
    const percent = Math.round((entry.config.progress ?? 0) * 100);
    track.setAttribute('aria-valuenow', String(percent));
    let fill = track.querySelector('span');
    if (!fill) {
      fill = document.createElement('span');
      track.appendChild(fill);
    }
    fill.style.width = `${percent}%`;
  }
}

export function dismissBanner(id) {
  const entry = banners.get(id);
  if (!entry) return;
  banners.delete(id);
  window.clearTimeout(entry.timer);
  entry.root.classList.remove('is-visible');
  window.setTimeout(() => {
    if (!banners.has(id)) entry.root.remove();
  }, 220);
}

export function dismissAllBanners() {
  Array.from(banners.keys()).forEach((id) => dismissBanner(id));
}
