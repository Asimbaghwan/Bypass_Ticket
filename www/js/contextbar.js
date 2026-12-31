/** Contextual properties bar: visible only while an annotation or shape is selected. */
import { on } from './bus.js';
import { els } from './dom.js';
import { getSelection } from './selection.js';
import { state } from './state.js';

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function parseColorToHex(value) {
  const text = String(value || '').trim();
  if (HEX_COLOR.test(text)) return text.toLowerCase();
  const match = text.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (!match) return '';
  return `#${[match[1], match[2], match[3]]
    .map((part) => Math.min(255, Number(part)).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Sync a color input and its visual swatch chip. */
export function setSwatch(input, value) {
  if (!input) return;
  const hex = parseColorToHex(value);
  if (!hex) return;
  input.value = hex;
  const label = input.closest('.color-swatch');
  if (label) label.style.setProperty('--swatch', hex);
}

export function isTextBorderOn(text) {
  if (!text) return false;
  const style = text.style;
  const width = style.borderTopWidth || '';
  const styleValue = style.borderTopStyle || style.borderStyle || '';
  if (!width || width === '0px' || width === '0' || styleValue === 'none') return false;
  if (style.border && style.border !== '0' && style.border !== 'none') return true;
  return width !== '' && width !== '0px';
}

function getTextTargets() {
  const selected = getSelection().filter((element) => element.classList.contains('annotation'));
  if (selected.length) return selected;
  return state.activeAnnotation && state.activeAnnotation.isConnected ? [state.activeAnnotation] : [];
}

function syncTextControls(annotation) {
  const text = annotation?.querySelector('.annotation-text');
  if (!text) return;
  setSwatch(els.textBgColor, text.style.backgroundColor || '#ffffff');

  const borderOn = isTextBorderOn(text);
  if (els.textBorderToggle) els.textBorderToggle.setAttribute('aria-pressed', borderOn ? 'true' : 'false');
  if (borderOn) {
    const borderHex = parseColorToHex(text.style.borderTopColor || text.style.borderColor);
    if (borderHex) setSwatch(els.textBorderColor, borderHex);
  }

  const dir = String(text.dir || text.style.direction || 'ltr').toLowerCase() === 'rtl' ? 'rtl' : 'ltr';
  if (els.textDirLtr) els.textDirLtr.setAttribute('aria-pressed', dir === 'ltr' ? 'true' : 'false');
  if (els.textDirRtl) els.textDirRtl.setAttribute('aria-pressed', dir === 'rtl' ? 'true' : 'false');
}

export function refreshContextBar() {
  if (!els.propertiesBar) return;
  const selection = getSelection();
  const textTargets = selection.filter((element) => element.classList.contains('annotation'));
  const shapeTargets = selection.filter((element) => element.classList.contains('doc-object'));
  const hasText = Boolean(textTargets.length || (state.activeAnnotation && state.activeAnnotation.isConnected));
  const hasShape = shapeTargets.length > 0;
  const visible = hasText || hasShape;

  els.propertiesBar.classList.toggle('hidden', !visible);
  if (els.propTextGroup) els.propTextGroup.classList.toggle('hidden', !hasText);
  if (els.propShapeGroup) els.propShapeGroup.classList.toggle('hidden', !hasShape);
  if (els.editorScreen) els.editorScreen.classList.toggle('has-properties', visible);

  if (els.propsTitle) {
    if (hasText && hasShape) els.propsTitle.textContent = 'Selection';
    else if (hasShape) {
      els.propsTitle.textContent = shapeTargets.length > 1 ? `${shapeTargets.length} shapes` : 'Shape';
    } else if (textTargets.length > 1) {
      els.propsTitle.textContent = `${textTargets.length} text objects`;
    } else {
      els.propsTitle.textContent = 'Text';
    }
  }

  const active =
    state.activeAnnotation && state.activeAnnotation.isConnected
      ? state.activeAnnotation
      : textTargets[0] || null;
  if (active) syncTextControls(active);

  if (hasShape) {
    const model = shapeTargets[0]._bypassModel;
    if (model) {
      if (model.color) setSwatch(els.shapeColor, model.color);
      if (model.strokeWidth && els.strokeWidth) {
        const value = String(model.strokeWidth);
        if (Array.from(els.strokeWidth.options).some((option) => option.value === value)) {
          els.strokeWidth.value = value;
        }
      }
    }
  }
}

/** Text annotations affected by a style change (selected annotations, else the active one). */
export function getStyledTextTargets() {
  return getTextTargets();
}

on('selection:changed', refreshContextBar);
on('doc:loaded', refreshContextBar);
on('doc:cleared', refreshContextBar);
on('doc:changed', refreshContextBar);
