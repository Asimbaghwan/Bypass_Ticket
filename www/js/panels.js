import { els } from './dom.js';

/**
 * Collapsible right-side drawer with a tab rail (Pages, Objects, Smart fields,
 * Projects, Batch). Only one pane is open at a time; the canvas stays clear
 * whenever the drawer is closed.
 */
const DRAWER_TABS = ['pages', 'objects', 'smart', 'projects', 'batch'];

let overlay = null;
let activeTab = '';
const openHandlers = new Map();

function ensureOverlay() {
  if (overlay && overlay.isConnected) return overlay;
  overlay = document.getElementById('panelOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'panelOverlay';
    overlay.className = 'panel-overlay';
    document.body.appendChild(overlay);
  }
  overlay.addEventListener('click', closeSidePanels);
  return overlay;
}

function applyDrawerState(tab) {
  activeTab = DRAWER_TABS.includes(tab) ? tab : '';
  const open = Boolean(activeTab);
  const drawer = els.sideDrawer || document.getElementById('sideDrawer');
  if (drawer) {
    drawer.classList.toggle('is-open', open);
    if (activeTab) drawer.dataset.activeTab = activeTab;
    else delete drawer.dataset.activeTab;
  }
  document.querySelectorAll('[data-drawer-pane]').forEach((pane) => {
    const on = open && pane.dataset.drawerPane === activeTab;
    pane.classList.toggle('is-open', on);
    pane.setAttribute('aria-hidden', on ? 'false' : 'true');
  });
  document.querySelectorAll('[data-drawer-tab]').forEach((button) => {
    const on = open && button.dataset.drawerTab === activeTab;
    button.classList.toggle('is-active', on);
    button.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  const ov = ensureOverlay();
  ov.classList.toggle('is-visible', open);
  if (els.editorScreen) els.editorScreen.classList.toggle('drawer-open', open);
}

/** Open the drawer on a specific tab and run any registered open handlers. */
export function openDrawerTab(tab) {
  if (!DRAWER_TABS.includes(tab)) return;
  const changed = activeTab !== tab;
  applyDrawerState(tab);
  if (changed) {
    const pane = document.querySelector(`[data-drawer-pane="${tab}"]`);
    if (pane) {
      const scroller = pane.querySelector('.drawer-pane-body, .pages-list');
      if (scroller && typeof scroller.scrollTo === 'function') scroller.scrollTo({ top: 0 });
    }
  }
  const handlers = openHandlers.get(tab);
  if (handlers) {
    handlers.forEach((handler) => {
      try {
        handler();
      } catch (error) {
        console.error(`Drawer tab "${tab}" handler failed.`, error);
      }
    });
  }
}

export function toggleDrawerTab(tab) {
  if (!DRAWER_TABS.includes(tab)) return;
  if (activeTab === tab) closeSidePanels();
  else openDrawerTab(tab);
}

/** Register a callback that runs whenever a drawer tab is opened. */
export function onDrawerTabOpen(tab, handler) {
  if (!DRAWER_TABS.includes(tab) || typeof handler !== 'function') return () => {};
  if (!openHandlers.has(tab)) openHandlers.set(tab, new Set());
  openHandlers.get(tab).add(handler);
  return () => openHandlers.get(tab)?.delete(handler);
}

export function getActiveDrawerTab() {
  return activeTab;
}

export function closeSidePanels() {
  if (!activeTab && !document.querySelector('.drawer-pane.is-open')) return;
  applyDrawerState('');
}

/** Backwards-compatible helpers: accept the old panel elements. */
export function openSidePanel(panel) {
  const tab = panel && panel.dataset ? panel.dataset.drawerPane : '';
  if (tab) openDrawerTab(tab);
}

export function toggleSidePanel(panel) {
  const tab = panel && panel.dataset ? panel.dataset.drawerPane : '';
  if (tab) toggleDrawerTab(tab);
}

export function setupPanels() {
  ensureOverlay();
  document.querySelectorAll('[data-drawer-tab]').forEach((button) => {
    button.addEventListener('click', () => toggleDrawerTab(button.dataset.drawerTab));
  });
  document.querySelectorAll('[data-close-panel]').forEach((button) => {
    button.addEventListener('click', closeSidePanels);
  });
}
