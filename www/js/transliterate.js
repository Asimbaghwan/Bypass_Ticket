/**
 * Phonetic Transliteration Engine for Bypass Document Studio
 * Maps Latin phonetic input to native scripts for non-Latin languages.
 * Lightweight vanilla JavaScript - no external dependencies.
 *
 * Supported Tesseract language codes:
 * - hin (Hindi/Devanagari): typing "namaste" -> "नमस्ते"
 * - ara (Arabic): typing "marhaban" -> "مرحبا"
 * - ben (Bengali): typing "namaste" -> "নমস্তে"
 * - tam (Tamil): typing "vanakkam" -> "வணக்கம்"
 * - tel (Telugu): typing "vanakkam" -> "వనకమ్"
 * - urd (Urdu): typing "adab" -> "آداب"
 * - rus (Russian): typing "privet" -> "привет"
 * - chi_sim (Chinese): typing "ni hao" -> "你好"
 * - spa/fra/deu/ita/por (Latin scripts): accent, umlaut and cedilla support
 * - eng (English): passes through as-is
 *
 * Short legacy aliases (hi, ar, bn, ta, te, ur, ru, zh, es, fr, de, it, pt)
 * are also accepted by the public helpers.
 */

(function initializeBypassTransliteration(global) {
  'use strict';

  const LANGUAGE_ALIASES = {
    eng: 'eng',
    hi: 'hi',
    hin: 'hi',
    ar: 'ar',
    ara: 'ar',
    bn: 'bn',
    ben: 'bn',
    ta: 'ta',
    tam: 'ta',
    te: 'te',
    tel: 'te',
    ur: 'ur',
    urd: 'ur',
    ru: 'ru',
    rus: 'ru',
    zh: 'zh',
    chi_sim: 'zh',
    chi_tra: 'zh',
    es: 'es',
    spa: 'es',
    fr: 'fr',
    fra: 'fr',
    de: 'de',
    deu: 'de',
    it: 'it',
    ita: 'it',
    pt: 'pt',
    por: 'pt',
  };

  // Phonetic mapping tables for each language.
  // Keys are Latin character sequences; values are native-script characters.
  const TRANSLITERATION_MAPS = {
    // Hindi (Devanagari)
    hi: {
      enabled: true,
      map: {
        'namaste': 'नमस्ते',
        'kha': 'ख',
        'gha': 'घ',
        'chh': 'छ',
        'jh': 'झ',
        'th': 'थ',
        'dh': 'ध',
        'ph': 'फ',
        'bh': 'भ',
        'shh': 'ष',
        'aa': 'आ',
        'ee': 'ी',
        'oo': 'उ',
        'ai': 'ै',
        'au': 'ौ',
        'ka': 'का',
        'ga': 'गा',
        'na': 'ना',
        'a': '',
        'i': 'ि',
        'u': 'उ',
        'e': 'े',
        'o': 'ो',
        'k': 'क',
        'g': 'ग',
        'ch': 'च',
        'j': 'ज',
        't': 'त',
        'd': 'द',
        'n': 'न',
        'p': 'प',
        'b': 'ब',
        'm': 'म',
        'y': 'य',
        'r': 'र',
        'l': 'ल',
        'v': 'व',
        'sh': 'श',
        's': 'स',
        'h': 'ह',
      },
    },

    // Arabic
    ar: {
      enabled: true,
      map: {
        'marhaban': 'مرحبا',
        'kis': 'كيف',
        'hal': 'حال',
        'shukran': 'شكراً',
        'ism': 'اسم',
        'anta': 'أنت',
        'anti': 'أنتِ',
        'bukra': 'بكرا',
        "insha'allah": 'إن شاء الله',
        'th': 'ث',
        'kh': 'خ',
        'dh': 'ذ',
        'sh': 'ش',
        'sad': 'ص',
        'dad': 'ض',
        'tah': 'ط',
        'zah': 'ظ',
        'ayn': 'ع',
        'ghain': 'غ',
        'fa': 'ف',
        'qaf': 'ق',
        'kaf': 'ك',
        'lam': 'ل',
        'mim': 'م',
        'nun': 'ن',
        'waw': 'و',
        'ha': 'ه',
        'ya': 'ي',
        'ma': 'ما',
        'na': 'لا',
        'a': 'ا',
        'b': 'ب',
        't': 'ت',
        'j': 'ج',
        'h': 'ح',
        'd': 'د',
        'r': 'ر',
        'z': 'ز',
        's': 'س',
      },
    },

    // Bengali
    bn: {
      enabled: true,
      map: {
        'namaste': 'নমস্তে',
        'shukriya': 'শুক্রিয়া',
        'ki': 'কি',
        'hal': 'হাল',
        'kh': 'খ',
        'gh': 'ঘ',
        'ng': 'ঙ',
        'ch': 'ছ',
        'jh': 'ঝ',
        'th': 'থ',
        'dh': 'ধ',
        'ph': 'ফ',
        'bh': 'ভ',
        'sh': 'ষ',
        'ee': 'ী',
        'uu': 'ূ',
        'ai': 'ৈ',
        'au': 'ৌ',
        'wr': 'ড়',
        'k': 'ক',
        'g': 'গ',
        'c': 'চ',
        'j': 'জ',
        't': 'ত',
        'd': 'দ',
        'n': 'ন',
        'p': 'প',
        'b': 'ব',
        'm': 'ম',
        'y': 'য়',
        'r': 'র',
        'l': 'ল',
        's': 'স',
        'h': 'স',
        'a': 'া',
        'i': 'ি',
        'u': 'ু',
        'e': 'ে',
        'o': 'ো',
      },
    },

    // Tamil
    ta: {
      enabled: true,
      map: {
        'vanakkam': 'வணக்கம்',
        'shukriya': 'உபக்காரராது',
        'veni': 'வணி',
        'ka': 'கா',
        'ki': 'கி',
        'na': 'நா',
        'ch': 'ச்',
        'th': 'த',
        'sh': 'ஷ',
        'ii': 'ீ',
        'uu': 'ூ',
        'ai': 'ை',
        'au': 'ௌ',
        'k': 'க',
        'g': 'ஜ',
        'j': 'ஜ',
        'ñ': 'ஞ',
        't': 'த',
        'n': 'ந',
        'p': 'ப',
        'b': 'ப',
        'm': 'ம',
        'y': 'ய',
        'r': 'ர',
        'l': 'ல',
        'z': 'ழ',
        's': 'ச',
        'h': 'ஹ',
        'a': 'ா',
        'i': 'ி',
        'u': 'ு',
        'e': 'ெ',
        'o': 'ொ',
      },
    },

    // Telugu
    te: {
      enabled: true,
      map: {
        'vanakkam': 'వనకమ్',
        'ka': 'క',
        'ki': 'కి',
        'na': 'ని',
        'ch': 'చ',
        'th': 'థ',
        'sh': 'ష',
        'ii': 'ీ',
        'uu': 'ూ',
        'ai': 'ై',
        'au': 'ౌ',
        'k': 'క',
        'g': 'గ',
        'j': 'జ',
        't': 'త',
        'd': 'ద',
        'n': 'న',
        'p': 'ప',
        'b': 'బ',
        'm': 'మ',
        'y': 'య',
        'r': 'ర',
        'l': 'ల',
        'v': 'వ',
        'z': 'జ',
        's': 'స',
        'h': 'హ',
        'a': 'ా',
        'i': 'ి',
        'u': 'ు',
        'e': 'ె',
        'o': 'ొ',
      },
    },

    // Urdu
    ur: {
      enabled: true,
      map: {
        'adab': 'آداب',
        'shukriya': 'شکریہ',
        'khuda': 'خدا',
        'allah': 'اللہ',
        "insha'allah": 'إن شاء الله',
        'th': 'ث',
        'kh': 'خ',
        'dh': 'ذ',
        'sh': 'ش',
        'sad': 'ص',
        'dad': 'ض',
        'tah': 'ط',
        'zah': 'ظ',
        'ayn': 'ع',
        'ghain': 'غ',
        'fa': 'ف',
        'qaf': 'ق',
        'kaf': 'ك',
        'lam': 'ل',
        'mim': 'م',
        'nun': 'ن',
        'waw': 'و',
        'ha': 'ه',
        'ya': 'ي',
        'a': 'ا',
        'b': 'ب',
        't': 'ت',
        'j': 'ج',
        'h': 'ح',
        'd': 'د',
        'r': 'ر',
        'z': 'ز',
        's': 'س',
      },
    },

    // Russian (Cyrillic)
    ru: {
      enabled: true,
      map: {
        'privet': 'привет',
        'spasibo': 'спасибо',
        'do svidaniya': 'до свидания',
        'kak dela': 'как дела',
        'zdorovo': 'здорово',
        'yo': 'ё',
        'zh': 'ж',
        'kh': 'х',
        'ts': 'ц',
        'ch': 'ч',
        'sh': 'ш',
        'sch': 'щ',
        'yu': 'ю',
        'ya': 'я',
        'a': 'а',
        'b': 'б',
        'v': 'в',
        'g': 'г',
        'd': 'д',
        'e': 'е',
        'z': 'з',
        'i': 'и',
        'y': 'й',
        'k': 'к',
        'l': 'л',
        'm': 'м',
        'n': 'н',
        'o': 'о',
        'p': 'п',
        'r': 'р',
        's': 'с',
        't': 'т',
        'u': 'у',
        'f': 'ф',
        'h': 'х',
      },
    },

    // Chinese (Pinyin phrases -> Hanzi)
    zh: {
      enabled: true,
      map: {
        'ni hao': '你好',
        'ni hao ma': '你好吗',
        'xie xie': '谢谢',
        'zai jian': '再见',
        'wo jia': '我家',
        'wo hui': '我会',
        'ni ne': '你呢',
      },
      preserveUnmapped: true,
    },

    // Spanish (accent support; text is entered as-is)
    es: {
      enabled: true,
      map: {},
      preserveUnmapped: true,
    },

    // French (accent support; text is entered as-is)
    fr: {
      enabled: true,
      map: {},
      preserveUnmapped: true,
    },

    // German (umlaut support)
    de: {
      enabled: true,
      map: {},
      preserveUnmapped: true,
      convert: function convertGerman(text) {
        return text
          .replace(/ue/gi, 'Ü')
          .replace(/ae/gi, 'Ä')
          .replace(/oe/gi, 'Ö');
      },
    },

    // Italian (accent support; text is entered as-is)
    it: {
      enabled: true,
      map: {},
      preserveUnmapped: true,
    },

    // Portuguese (cedilla support)
    pt: {
      enabled: true,
      map: {},
      preserveUnmapped: true,
      convert: function convertPortuguese(text) {
        return text.replace(/c(?=[aou])/gi, function replaceCedilla(match) {
          return match === 'C' ? 'Ç' : 'ç';
        });
      },
    },

    // English - passes through
    eng: {
      enabled: false,
      map: {},
      preserveUnmapped: true,
    },
  };

  const SORTED_KEYS = new Map();

  function normalizeLanguageCode(langCode) {
    const key = String(langCode || 'eng').trim().toLowerCase().replace(/-/g, '_');
    return LANGUAGE_ALIASES[key] || key;
  }

  function getSortedKeys(langCode) {
    if (SORTED_KEYS.has(langCode)) return SORTED_KEYS.get(langCode);
    const entry = TRANSLITERATION_MAPS[langCode];
    const keys = entry ? Object.keys(entry.map) : [];
    keys.sort(function sortByLengthThenAlpha(a, b) {
      return b.length - a.length || a.localeCompare(b);
    });
    SORTED_KEYS.set(langCode, keys);
    return keys;
  }

  function convertWithMap(text, langCode) {
    const entry = TRANSLITERATION_MAPS[langCode];
    if (!entry) return text;
    const lower = text.toLowerCase();
    if (!lower.trim()) return text;

    // Check for a full word/phrase match first.
    if (
      Object.prototype.hasOwnProperty.call(entry.map, lower) &&
      entry.map[lower] &&
      entry.map[lower] !== lower
    ) {
      return entry.map[lower];
    }

    const keys = getSortedKeys(langCode);
    let result = '';
    for (let index = 0; index < lower.length;) {
      let matched = false;
      for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
        const key = keys[keyIndex];
        if (!key || !lower.startsWith(key, index)) continue;
        const value = entry.map[key];
        if (value === lower) continue;
        result += value;
        index += key.length;
        matched = true;
        break;
      }
      if (matched) continue;

      const sourceChar = text[index] || lower[index];
      const lowerChar = lower[index];
      if (entry.preserveUnmapped) {
        result += sourceChar;
      } else if (/\s/.test(lowerChar) || /[0-9.,!?;:'"()[\]{}@#$%^&*_+=<>/\\|~`-]/.test(lowerChar)) {
        result += sourceChar;
      }
      index += 1;
    }
    return result || text;
  }

  /**
   * Main transliteration converter function.
   * @param {string} text - The text to convert.
   * @param {string} langCode - Tesseract code or legacy alias.
   * @returns {string} The transliterated text.
   */
  function convertPhonetic(text, langCode) {
    const source = typeof text === 'string' ? text : String(text || '');
    const lang = normalizeLanguageCode(langCode);
    const entry = TRANSLITERATION_MAPS[lang];
    if (!entry || !entry.enabled) return source;
    if (typeof entry.convert === 'function') return entry.convert(source);
    return convertWithMap(source, lang);
  }

  /**
   * Detects if a language requires special font/RTL handling.
   * @param {string} langCode - Tesseract code or legacy alias.
   * @returns {{dir: 'ltr'|'rtl', fontFamily: string}}
   */
  function getLanguageDirectionAndFont(langCode) {
    const lang = normalizeLanguageCode(langCode);
    const result = { dir: 'ltr', fontFamily: 'Arial, Helvetica, sans-serif' };

    if (lang === 'ar' || lang === 'ur') {
      result.dir = 'rtl';
      result.fontFamily =
        '"Noto Sans Arabic", "Noto Naskh Arabic", "Segoe UI", Tahoma, "Arial Unicode MS", Arial, sans-serif';
    } else if (lang === 'hi') {
      result.fontFamily =
        '"Noto Sans Devanagari", "Nirmala UI", Mangal, "Arial Unicode MS", Arial, sans-serif';
    } else if (lang === 'bn') {
      result.fontFamily =
        '"Noto Sans Bengali", "Nirmala UI", Vrinda, "Arial Unicode MS", Arial, sans-serif';
    } else if (lang === 'ta') {
      result.fontFamily =
        '"Noto Sans Tamil", "Nirmala UI", Latha, "Arial Unicode MS", Arial, sans-serif';
    } else if (lang === 'te') {
      result.fontFamily =
        '"Noto Sans Telugu", "Nirmala UI", Gautami, "Arial Unicode MS", Arial, sans-serif';
    } else if (lang === 'zh') {
      result.fontFamily =
        '"Noto Sans CJK SC", "Noto Sans SC", "Microsoft YaHei", "PingFang SC", SimSun, Arial, sans-serif';
    } else if (lang === 'ru') {
      result.fontFamily = '"Noto Sans", "Segoe UI", Arial, "Arial Unicode MS", sans-serif';
    } else if (['es', 'fr', 'de', 'it', 'pt'].includes(lang)) {
      result.fontFamily = '"Noto Sans", "Segoe UI", Arial, Helvetica, sans-serif';
    }

    return result;
  }

  /**
   * Apply language-specific direction and font to a text element.
   * @param {HTMLElement} el - The element to style.
   * @param {string} langCode - Tesseract code or legacy alias.
   */
  function applyLanguageStyle(el, langCode) {
    if (!el || !el.style) return;
    const langInfo = getLanguageDirectionAndFont(langCode);
    el.dir = langInfo.dir;
    if (typeof el.setAttribute === 'function') el.setAttribute('dir', langInfo.dir);
    el.style.direction = langInfo.dir;
    el.style.textAlign = langInfo.dir === 'rtl' ? 'right' : 'left';
    el.style.fontFamily = langInfo.fontFamily;
  }

  function getElementText(el) {
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      return typeof el.value === 'string' ? el.value : '';
    }
    return el.textContent || '';
  }

  function placeCaretAtEnd(el) {
    if (!el || !(el.isContentEditable || el.contentEditable === 'true')) return;
    if (
      typeof window === 'undefined' ||
      typeof document === 'undefined' ||
      typeof window.getSelection !== 'function' ||
      typeof document.createRange !== 'function'
    ) {
      return;
    }
    try {
      const selection = window.getSelection();
      if (!selection) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    } catch {
      /* Caret restoration is best-effort only. */
    }
  }

  function isCaretAtEnd(el) {
    if (!el || !(el.isContentEditable || el.contentEditable === 'true')) return true;
    if (typeof window === 'undefined' || typeof window.getSelection !== 'function') return true;
    try {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return false;
      const range = selection.getRangeAt(0);
      if (typeof el.contains === 'function' && !el.contains(range.startContainer)) return false;
      const after = range.cloneRange();
      after.selectNodeContents(el);
      after.setStart(range.endContainer, range.endOffset);
      return after.toString().length === 0;
    } catch {
      return false;
    }
  }

  function setElementText(el, text) {
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      el.value = text;
      try {
        el.selectionStart = text.length;
        el.selectionEnd = text.length;
      } catch {
        /* Some input types do not support selection ranges. */
      }
      return;
    }
    el.textContent = text;
    placeCaretAtEnd(el);
  }

  function dispatchInput(el) {
    if (typeof Event === 'undefined' || typeof el.dispatchEvent !== 'function') return;
    try {
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } catch {
      /* Ignore environments without DOM events. */
    }
  }

  function replaceTrailingText(el, text) {
    setElementText(el, text);
    el._transliterationInternal = true;
    dispatchInput(el);
    el._transliterationInternal = false;
  }

  function isConvertibleKey(key) {
    return key.length > 1 && /^[a-z][a-z' -]*$/i.test(key);
  }

  function convertTrailingSegment(text, langCode) {
    const lang = normalizeLanguageCode(langCode);
    const entry = TRANSLITERATION_MAPS[lang];
    if (!entry || !entry.enabled || !text) return { text, changed: false };

    const lower = text.toLowerCase();
    const keys = getSortedKeys(lang);

    // Prefer dictionary words/phrases (e.g. "namaste", "ni hao", "do svidaniya").
    for (let index = 0; index < keys.length; index += 1) {
      const key = keys[index];
      if (!isConvertibleKey(key) || !lower.endsWith(key)) continue;
      const start = text.length - key.length;
      if (start > 0 && /[a-z]/i.test(text[start - 1])) continue;
      const converted = entry.map[key];
      if (!converted || converted.toLowerCase() === key) continue;
      return {
        text: text.slice(0, start) + converted,
        changed: true,
      };
    }

    // Fall back to converting the final Latin word.
    const match = text.match(/[A-Za-z]+(?:['’][A-Za-z]+)?$/);
    if (!match) return { text, changed: false };
    const word = match[0];
    const converted = convertPhonetic(word, lang);
    if (!converted || converted === word || converted.toLowerCase() === word.toLowerCase()) {
      return { text, changed: false };
    }
    return {
      text: text.slice(0, text.length - word.length) + converted,
      changed: true,
    };
  }

  /**
   * Initialize transliteration for a text input element.
   * Calling this again with a new language updates the element without
   * stacking duplicate listeners.
   * @param {HTMLElement} inputEl - The contenteditable, input or textarea element.
   * @param {string} langCode - Tesseract code or legacy alias.
   */
  function initTransliteration(inputEl, langCode) {
    if (!inputEl || typeof inputEl.addEventListener !== 'function') return;
    inputEl._transliterationLanguage = normalizeLanguageCode(langCode);
    if (inputEl._transliterationBound) return;
    inputEl._transliterationBound = true;

    inputEl.addEventListener('compositionstart', function handleCompositionStart() {
      inputEl._transliterationComposing = true;
    });

    inputEl.addEventListener('compositionend', function handleCompositionEnd() {
      inputEl._transliterationComposing = false;
      if (inputEl._transliterationInternal) return;
      clearTimeout(inputEl._transliterationTimer);
      inputEl._transliterationTimer = setTimeout(function convertComposedText() {
        if (!isCaretAtEnd(inputEl)) return;
        const result = convertTrailingSegment(
          getElementText(inputEl),
          inputEl._transliterationLanguage,
        );
        if (result.changed) replaceTrailingText(inputEl, result.text);
      }, 100);
    });

    inputEl.addEventListener('keydown', function handleKeydown(event) {
      if (event.key !== ' ' && event.key !== 'Spacebar') return;
      if (inputEl._transliterationComposing || event.isComposing) return;
      if (!isCaretAtEnd(inputEl)) return;
      const result = convertTrailingSegment(
        getElementText(inputEl),
        inputEl._transliterationLanguage,
      );
      if (!result.changed) return;
      event.preventDefault();
      replaceTrailingText(inputEl, result.text + ' ');
    });

    inputEl.addEventListener('input', function handleInput(event) {
      if (inputEl._transliterationInternal) return;
      if ((event && event.isComposing) || inputEl._transliterationComposing) return;
      clearTimeout(inputEl._transliterationTimer);
      inputEl._transliterationTimer = setTimeout(function convertPausedInput() {
        if (inputEl._transliterationComposing) return;
        if (!isCaretAtEnd(inputEl)) return;
        const result = convertTrailingSegment(
          getElementText(inputEl),
          inputEl._transliterationLanguage,
        );
        if (result.changed) replaceTrailingText(inputEl, result.text);
      }, 300);
    });
  }

  const api = {
    convertPhonetic,
    initTransliteration,
    applyLanguageStyle,
    getLanguageDirectionAndFont,
    normalizeLanguageCode,
    TRANSLITERATION_MAPS,
    LANGUAGE_ALIASES,
  };

  if (typeof window !== 'undefined') window.BypassTransliteration = api;
  if (global) global.BypassTransliteration = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
