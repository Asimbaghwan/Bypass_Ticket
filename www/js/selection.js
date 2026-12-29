import { emit } from './bus.js';
import { state } from './state.js';

/** Selection state for annotations and document objects (multi-select aware). */
export function isSelected(element) {
  return Boolean(element && state.selectedObjects.has(element));
}

export function getSelection() {
  const result = [];
  for (const element of state.selectedObjects) {
    if (element.isConnected) result.push(element);
    else state.selectedObjects.delete(element);
  }
  return result;
}

export function selectOnly(element) {
  let changed = false;
  for (const current of Array.from(state.selectedObjects)) {
    if (current !== element) {
      current.classList.remove('is-selected');
      state.selectedObjects.delete(current);
      changed = true;
    }
  }
  if (element) {
    if (!state.selectedObjects.has(element)) {
      state.selectedObjects.add(element);
      changed = true;
    }
    element.classList.add('is-selected');
  }
  if (changed) emit('selection:changed');
}

export function selectMany(elements) {
  for (const current of state.selectedObjects) current.classList.remove('is-selected');
  state.selectedObjects.clear();
  for (const element of elements) {
    if (!element) continue;
    state.selectedObjects.add(element);
    element.classList.add('is-selected');
  }
  emit('selection:changed');
}

export function toggleSelection(element) {
  if (!element) return;
  if (state.selectedObjects.has(element)) {
    state.selectedObjects.delete(element);
    element.classList.remove('is-selected');
  } else {
    state.selectedObjects.add(element);
    element.classList.add('is-selected');
  }
  emit('selection:changed');
}

export function removeFromSelection(element) {
  if (!element) return;
  state.selectedObjects.delete(element);
  element.classList.remove('is-selected');
  emit('selection:changed');
}

export function clearSelection() {
  if (!state.selectedObjects.size) return;
  for (const element of state.selectedObjects) {
    element.classList.remove('is-selected');
  }
  state.selectedObjects.clear();
  emit('selection:changed');
}
