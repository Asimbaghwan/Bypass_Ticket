/** Tiny event bus shared by the editor modules. */
const listeners = new Map();

export function on(event, handler) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(handler);
  return () => listeners.get(event)?.delete(handler);
}

export function emit(event, payload) {
  const handlers = listeners.get(event);
  if (!handlers) return;
  for (const handler of Array.from(handlers)) {
    try {
      handler(payload);
    } catch (error) {
      console.error(`Listener for "${event}" failed.`, error);
    }
  }
}

/** Tell history, autosave and panels that document objects changed. */
export function notifyDocChanged(mode = 'commit', label = '') {
  emit('doc:changed', { mode, label });
}
