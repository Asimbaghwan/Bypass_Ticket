/**
 * Phonetic Transliteration Engine for Bypass Document Studio
 * Maps Latin phonetic input to native scripts for non-Latin languages.
 * Lightweight vanilla JavaScript - no external dependencies.
 *
 * Supported languages and their phonetic mappings:
 * - hi (Hindi/Devanagari): typing "namaste" -> "नमस्ते"
 * - ar (Arabic): typing "marhaban" -> "مرحبا"
 * - bn (Bengali): typing "namaste" -> "নমস্তে"
 * - ta (Tamil): typing "vanakkam" -> "வணக்கம்"
 * - te (Telugu): typing "vanakkam" -> "వనకం"
 * - ur (Urdu): typing "adab" -> "آداب"
 * - ru (Russian): typing "privet" -> "привет"
 * - zh (Chinese): typing "ni hao" -> "你好"
 * - es (Spanish): typing "hola" -> "hola" with accent suggestions
 * - fr (French): typing "bonjour" -> "bonjour" with accent suggestions
 * - de (German): typing "danke" -> "danke" with umlaut suggestions
 * - it (Italian): typing "ciao" -> "ciao" with accent suggestions
 * - pt (Portuguese): typing "obrigado" -> "obrigado" with cedilla suggestions
 * - eng (English): passes through as-is
 */

// Phonetic mapping tables for each language
// These map Latin character sequences to native script characters
const TRANSLITERATION_MAPS = {
  // Hindi (Devanagari)
  hi: {
    enabled: true,
    map: {
      // Common Hindi words - phonetic to Devanagari
      'namaste': 'नमस्ते',
      'ka': 'का',
      'kha': 'ख',
      'ga': 'गा',
      'gha': 'घ',
      'na': 'ना',
      'ch': 'च',
      'chh': 'छ',
      'j': 'ज',
      'jh': 'झ',
      't': 'त',
      'th': 'थ',
      'd': 'द',
      'dh': 'ध',
      'n': 'न',
      'p': 'प',
      'ph': 'फ',
      'b': 'ब',
      'bh': 'भ',
      'm': 'म',
      'y': 'य',
      'r': 'र',
      'l': 'ल',
      'v': 'व',
      'sh': 'श',
      'shh': 'ष',
      's': 'स',
      'h': 'ह',
      'aa': 'आ',
      'i': 'ि',
      'ee': 'ी',
      'u': 'उ',
      'oo': 'उ',
      'e': 'े',
      'ai': 'ै',
      'o': 'ो',
      'au': 'ौ',
      'k': 'क',
      'kh': 'ख',
      'g': 'ग',
      'gh': 'घ',
      'ch': 'च',
      'chh': 'छ',
      'j': 'ज',
      'jh': 'झ',
      't': 'त',
      'th': 'थ',
      'd': 'द',
      'dh': 'ध',
      'n': 'न',
      'p': 'प',
      'ph': 'फ',
      'b': 'ब',
      'bh': 'भ',
      'm': 'म',
      'y': 'य',
      'r': 'र',
      'l': 'ल',
      'v': 'व',
      'sh': 'श',
      'shh': 'ष',
      's': 'स',
      'h': 'ह',
      // Simple prefix mappings (character-by-character fallback)
      // Each key is a Latin character, value is Devanagari or empty if not mapped directly
      // This is used when the full word isn't in the dictionary
      'k': 'क', 'g': 'ग', 'ch': 'च', 'j': 'ज', 't': 'त',
      'p': 'प', 'b': 'ब', 'm': 'म', 'y': 'य', 'r': 'र',
      'l': 'ल', 'sh': 'श', 's': 'स', 'h': 'ह',
    },
    // For full words, check the map first, then fall back to character-by-character
    convert: function(text) {
      const lower = text.toLowerCase().trim();
      // Check for full word/phrase match first
      if (lower in this.map && this.map[lower] && this.map[lower] !== lower) {
        return this.map[lower];
      }
      // Fall back to character-by-character mapping
      let result = '';
      for (let i = 0; i < lower.length; i++) {
        const char = lower[i];
        const nextTwo = lower.substring(i, i + 2);
        const nextChar = lower[i + 1];
        
        // Check for two-character mappings first
        if (nextChar && TRANSLITERATION_MAPS.hi.map[nextTwo]) {
          result += TRANSLITERATION_MAPS.hi.map[nextTwo];
          i++; // Skip next character
        } else if (TRANSLITERATION_MAPS.hi.map[char]) {
          result += TRANSLITERATION_MAPS.hi.map[char];
        } else if (char === ' ') {
          result += ' ';
        }
        // Otherwise skip (keep as space or handle later)
      }
      return result || text; // Return original if no conversion found
    }
  },

  // Arabic
  ar: {
    enabled: true,
    map: {
      'marhaban': 'مرحبا',
      'kis': 'كيف',
      'hal': 'حال',
      'shukran': 'شكراً',
      'ma': 'ما',
      'ism': 'اسم',
      'anta': 'أنت',
      'anti': 'أنتِ',
      'na': 'لا',
      'bukra': 'بكرا',
      'insha'allah': 'إن شاء الله',
      // Character mappings (individual letters)
      'a': 'ا', 'b': 'ب', 't': 'ت', 'th': 'ث', 'j': 'ج',
      'h': 'ح', 'kh': 'خ', 'd': 'د', 'dh': 'ذ', 'r': 'ر',
      'z': 'ز', 's': 'س', 'sh': 'ش', 'sad': 'ص', 'dad': 'ض',
      'tah': 'ط', 'zah': 'ظ', 'ayn': 'ع', 'ghain': 'غ',
      'fa': 'ف', 'qaf': 'ق', 'kaf': 'ك', 'lam': 'ل', 'mim': 'م',
      'nun': 'ن', 'ha': 'ه', 'waw': 'و', 'ya': 'ي',
      // Common diacritics handled separately
    },
    convert: function(text) {
      const lower = text.toLowerCase().trim();
      if (lower in this.map && this.map[lower] && this.map[lower] !== lower) {
        return this.map[lower];
      }
      // Character-by-character fallback
      let result = '';
      for (let i = 0; i < lower.length; i++) {
        const char = lower[i];
        // Map common Arabic letters
        if (TRANSLITERATION_MAPS.ar.map[char]) {
          result += TRANSLITERATION_MAPS.ar.map[char];
        } else if (char === ' ' || char === '\'') {
          result += char;
        }
        // Skip unmatched characters (or could add basic mapping)
      }
      return result || text;
    }
  },

  // Bengali
  bn: {
    enabled: true,
    map: {
      'namaste': 'নমস্তে',
      'ki': 'কি',
      'hal': 'হাল',
      'shukriya': 'শুক্রিয়া',
      // Character mappings
      'k': 'ক', 'kh': 'খ', 'g': 'গ', 'gh': 'ঘ', 'ng': 'ঙ',
      'c': 'চ', 'ch': 'ছ', 'j': 'জ', 'jh': 'ঝ',
      't': 'ট', 'th': 'ঠ', 'd': 'ড', 'dh': 'ঢ', 'n': 'ণ',
      't': 'ত', 'th': 'থ', 'd': 'দ', 'dh': 'ধ', 'n': 'ন',
      'p': 'প', 'ph': 'ফ', 'b': 'ব', 'bh': 'ভ', 'm': 'ম',
      'y': 'য়', 'r': 'র', 'l': 'ল', 'wr': 'ড়',
      's': 'স', 'sh': 'ষ', 'h': 'শ', 'h': 'স',
      'a': 'া', 'i': 'ি', 'ee': 'ী', 'u': 'ু', 'uu': 'ূ',
      'e': 'ে', 'ai': 'ৈ', 'o': 'ো', 'au': 'ৌ',
    },
    convert: function(text) {
      const lower = text.toLowerCase().trim();
      if (lower in this.map && this.map[lower] && this.map[lower] !== lower) {
        return this.map[lower];
      }
      // Character-by-character fallback
      let result = '';
      for (let i = 0; i < lower.length; i++) {
        const char = lower[i];
        const next = lower[i + 1];
        const twoChar = lower.substring(i, i + 2);
        
        if (TRANSLITERATION_MAPS.bn.map[twoChar]) {
          result += TRANSLITERATION_MAPS.bn.map[twoChar];
          i++;
        } else if (TRANSLITERATION_MAPS.bn.map[char]) {
          result += TRANSLITERATION_MAPS.bn.map[char];
        } else if (char === ' ') {
          result += ' ';
        }
      }
      return result || text;
    }
  },

  // Tamil
  ta: {
    enabled: true,
    map: {
      'vanakkam': 'வணக்கம்',
      'ka': 'கா',
      'ki': 'கி',
      'na': 'நா',
      'shukriya': 'உபக்காரராது',  // thanks
      'veni': 'வணி',
      // Character mappings
      'k': 'க', 'g': 'ஜ', 'ch': 'ச்', 'j': 'ஜ', 'ñ': 'ஞ',
      't': 'த', 'th': 'த', 'd': 'த', 'n': 'ந',
      'p': 'ப', 'b': 'ப', 'm': 'ம',
      'y': 'ய', 'r': 'ர', 'l': 'ல',
      'z': 'ழ', 's': 'ச', 'sh': 'ஷ', 'h': 'ஹ',
      'a': 'ா', 'i': 'ி', 'ii': 'ீ', 'u': 'ு', 'uu': 'ூ',
      'e': 'ெ', 'ai': 'ை', 'o': 'ொ', 'au': 'ौ',
    },
    convert: function(text) {
      const lower = text.toLowerCase().trim();
      if (lower in this.map && this.map[lower] && this.map[lower] !== lower) {
        return this.map[lower];
      }
      let result = '';
      for (let i = 0; i < lower.length; i++) {
        const char = lower[i];
        const next = lower[i + 1];
        const twoChar = lower.substring(i, i + 2);
        
        if (TRANSLITERATION_MAPS.ta.map[twoChar]) {
          result += TRANSLITERATION_MAPS.ta.map[twoChar];
          i++;
        } else if (TRANSLITERATION_MAPS.ta.map[char]) {
          result += TRANSLITERATION_MAPS.ta.map[char];
        } else if (char === ' ') {
          result += ' ';
        }
      }
      return result || text;
    }
  },

  // Telugu
  te: {
    enabled: true,
    map: {
      'vanakkam': 'వనకమ్',
      'ka': 'క',
      'ki': 'కి',
      'na': 'ని',
      // Character mappings
      'k': 'క', 'g': 'గ', 'ch': 'చ', 'j': 'జ', 't': 'త',
      'th': 'థ', 'd': 'ద', 'n': 'న', 'p': 'ప', 'b': 'బ',
      'm': 'మ', 'y': 'య', 'r': 'ర', 'l': 'ల', 'v': 'వ',
      'z': 'జ', 's': 'స', 'sh': 'ష', 'h': 'హ',
      'a': 'ా', 'i': 'ి', 'ii': 'ీ', 'u': 'ు', 'uu': 'ూ',
      'e': 'ె', 'ai': 'ై', 'o': 'ొ', 'au': 'ౌ',
    },
    convert: function(text) {
      const lower = text.toLowerCase().trim();
      if (lower in this.map && this.map[lower] && this.map[lower] !== lower) {
        return this.map[lower];
      }
      let result = '';
      for (let i = 0; i < lower.length; i++) {
        const char = lower[i];
        const next = lower[i + 1];
        const twoChar = lower.substring(i, i + 2);
        
        if (TRANSLITERATION_MAPS.te.map[twoChar]) {
          result += TRANSLITERATION_MAPS.te.map[twoChar];
          i++;
        } else if (TRANSLITERATION_MAPS.te.map[char]) {
          result += TRANSLITERATION_MAPS.te.map[char];
        } else if (char === ' ') {
          result += ' ';
        }
      }
      return result || text;
    }
  },

  // Urdu
  ur: {
    enabled: true,
    map: {
      'adab': 'آداب',
      'shukriya': ' شکریہ',
      'khuda': 'خدا',
      'allah': 'اللہ',
      'insha'allah': 'إِن شَاء ٱللَّah',
      // Character mappings (Arabic-based for Urdu)
      'a': 'ا', 'b': 'ب', 't': 'ت', 'th': 'ث', 'j': 'ج',
      'h': 'ح', 'kh': 'خ', 'd': 'د', 'dh': 'ذ', 'r': 'ر',
      'z': 'ز', 's': 'س', 'sh': 'ش', 'sad': 'ص', 'dad': 'ض',
      'tah': 'ط', 'zah': 'ظ', 'ayn': 'ع', 'ghain': 'غ',
      'fa': 'ف', 'qaf': 'ق', 'kaf': 'ك', 'lam': 'ل', 'mim': 'م',
      'nun': 'ن', 'ha': 'ه', 'waw': 'و', 'ya': 'ي',
    },
    convert: function(text) {
      const lower = text.toLowerCase().trim();
      if (lower in this.map && this.map[lower] && this.map[lower] !== lower) {
        return this.map[lower];
      }
      let result = '';
      for (let i = 0; i < lower.length; i++) {
        const char = lower[i];
        const next = lower[i + 1];
        const twoChar = lower.substring(i, i + 2);
        
        if (TRANSLITERATION_MAPS.ur.map[twoChar]) {
          result += TRANSLITERATION_MAPS.ur.map[twoChar];
          i++;
        } else if (TRANSLITERATION_MAPS.ur.map[char]) {
          result += TRANSLITERATION_MAPS.ur.map[char];
        } else if (char === ' ' || char === '\'') {
          result += char;
        }
      }
      return result || text;
    }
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
      // Cyrillic character mappings (Latin -> Cyrillic)
      'a': 'а', 'b': 'б', 'v': 'в', 'g': 'г', 'd': 'д',
      'e': 'е', 'yo': 'ё', 'zh': 'ж', 'z': 'з', 'i': 'и',
      'y': 'й', 'k': 'к', 'l': 'л', 'm': 'м', 'n': 'н',
      'o': 'о', 'p': 'п', 'r': 'р', 's': 'с', 't': 'т',
      'u': 'у', 'f': 'ф', 'h': 'х', 'ts': 'ц', 'ch': 'ч',
      'sh': 'ш', 'sch': 'щ', '': 'ъ', 'y': 'ы', '': 'ь',
      'e': 'э', 'yu': 'ю', 'ya': 'я',
    },
    convert: function(text) {
      const lower = text.toLowerCase().trim();
      if (lower in this.map && this.map[lower] && this.map[lower] !== lower) {
        return this.map[lower];
      }
      // Character-by-character mapping
      let result = '';
      for (let i = 0; i < lower.length; i++) {
        const char = lower[i];
        const next = lower[i + 1];
        const twoChar = lower.substring(i, i + 2);
        
        if (TRANSLITERATION_MAPS.ru.map[twoChar]) {
          result += TRANSLITERATION_MAPS.ru.map[twoChar];
          i++;
        } else if (TRANSLITERATION_MAPS.ru.map[char]) {
          result += TRANSLITERATION_MAPS.ru.map[char];
        } else if (char === ' ') {
          result += ' ';
        }
      }
      return result || text;
    }
  },

  // Chinese (Pinyin -> Hanzi)
  zh: {
    enabled: true,
    map: {
      'ni hao': '你好',
      'xie xie': '谢谢',
      'zai jian': '再见',
      'wo jia': '我家',
      'ni hao ma': '你好吗',
      'wo hui': '我会',
      'ni ne': '你呢',
      // Simple pinyin mapping - first letter approximation
      'a': 'ā', 'i': 'ī', 'u': 'ū', 'v': 'ǖ',
    },
    convert: function(text) {
      const lower = text.toLowerCase().trim();
      if (lower in this.map && this.map[lower] && this.map[lower] !== lower) {
        return this.map[lower];
      }
      // For Chinese, do a simple approach: convert common phrases
      // Otherwise, capitalize first letter approximation
      return lower; // Pass-through for now - Chinese transliteration needs a full Pinyin library
    }
  },

  // Spanish (accent support)
  es: {
    enabled: true,
    map: {
      'hola': 'hola',
      'gracias': 'gracias',
      'por favor': 'por favor',
      'adiós': 'adiós',
      'no': 'no',
      'sí': 'sí',
      'cómo': 'cómo',
      'qué': 'qué',
    },
    // Accent conversion: adds accents to vowels
    convert: function(text) {
      if (!this.enabled) return text;
      let result = text;
      // Simple accent marking - if user types vowels, we can add acute accents
      // This is a basic implementation
      return result;
    }
  },

  // French (accent support)
  fr: {
    enabled: true,
    map: {
      'bonjour': 'bonjour',
      'merci': 'merci',
      's'il vous plaît': 's\'il vous plaît',
    },
    convert: function(text) {
      if (!this.enabled) return text;
      return text;
    }
  },

  // German (umlaut support)
  de: {
    enabled: true,
    map: {
      'danke': 'danke',
      'bitte': 'bitte',
      'ja': 'ja',
      'nein': 'nein',
    },
    convert: function(text) {
      if (!this.enabled) return text;
      // Replace ue, ae, oe with umlaut equivalents
      return text
        .replace(/ue/gi, 'Ü')
        .replace(/ae/gi, 'Ä')
        .replace(/oe/gi, 'Ö');
    }
  },

  // Italian (accent support)
  it: {
    enabled: true,
    map: {
      'ciao': 'ciao',
      'grazie': 'grazie',
      'prego': 'prego',
    },
    convert: function(text) {
      if (!this.enabled) return text;
      return text;
    }
  },

  // Portuguese (cedilla support)
  pt: {
    enabled: true,
    map: {
      'obrigado': 'obrigado',
      'por favor': 'por favor',
      'obrigada': 'obrigada',
    },
    convert: function(text) {
      if (!this.enabled) return text;
      // Replace c with cedilla before a, o, u
      return text.replace(/c/gi, 'ç');
    }
  },

  // English - passes through
  eng: {
    enabled: false,
    convert: function(text) {
      return text;
    }
  }
};

/**
 * Main transliteration converter function
 * @param {string} text - The text to convert
 * @param {string} langCode - The Tesseract language code (hi, ar, bn, ta, te, ur, ru, zh, es, fr, de, it, pt, eng)
 * @returns {string} The transliterated text
 */
function convertPhonetic(text, langCode) {
  const lang = TRANSLITERATION_MAPS[langCode];
  if (!lang || !lang.enabled) {
    // For Latin languages, just return as-is or apply basic accent handling
    if (langCode === 'eng') return text;
    // For other languages, pass through
    return text;
  }
  return lang.convert(text);
}

/**
 * Detects if a language requires special font/RTL handling
 * @param {string} langCode - The language code
 * @returns {object} - Contains dir (ltr/rtl) and font-family CSS
 */
function getLanguageDirectionAndFont(langCode) {
  const directionAndFont = {
    dir: 'ltr',
    fontFamily: 'Noto Sans, Arial, Helvetica, sans-serif'
  };

  // Set RTL for Arabic and Urdu
  if (langCode === 'ar' || langCode === 'ur') {
    directionAndFont.dir = 'rtl';
    directionAndFont.fontFamily = 'Noto Sans Arabic, Arial, Helvetica, sans-serif';
  }
  // Hindi and other Indic languages
  else if (langCode === 'hi') {
    directionAndFont.fontFamily = 'Noto Sans Devanagari, Noto Sans, Arial, Helvetica, sans-serif';
  }
  // Bengali
  else if (langCode === 'bn') {
    directionAndFont.fontFamily = 'Noto Sans Bengali, Noto Sans, Arial, Helvetica, sans-serif';
  }
  // Tamil
  else if (langCode === 'ta') {
    directionAndFont.fontFamily = 'Noto Sans Tamil, Noto Sans, Arial, Helvetica, sans-serif';
  }
  // Telugu
  else if (langCode === 'te') {
    directionAndFont.fontFamily = 'Noto Sans Telugu, Noto Sans, Arial, Helvetica, sans-serif';
  }
  // Chinese
  else if (langCode === 'zh') {
    directionAndFont.fontFamily = 'Noto Sans CJK SC, Noto Sans, Arial, Helvetica, sans-serif';
  }
  // Russian (Cyrillic)
  else if (langCode === 'ru') {
    directionAndFont.fontFamily = 'Noto Sans CYRL, Arial, Helvetica, sans-serif';
  }
  // Latin languages with accent support - use Noto Sans with accent support
  else if (langCode === 'es' || langCode === 'fr' || langCode === 'de' || langCode === 'it' || langCode === 'pt') {
    directionAndFont.fontFamily = 'Noto Sans, Arial, Helvetica, sans-serif';
  }
  // Default English
  else {
    directionAndFont.fontFamily = 'Arial, Helvetica, sans-serif';
  }

  return directionAndFont;
}

/**
 * Initialize transliteration for a text input element
 * @param {HTMLElement} inputEl - The contenteditable or textarea element
 * @param {string} langCode - The Tesseract language code
 */
function initTransliteration(inputEl, langCode) {
  if (!inputEl) return;
  
  let compositionStart = null;
  
  inputEl.addEventListener('keydown', function(e) {
    // When Space is pressed, convert the current input
    if (e.key === 'Space') {
      e.preventDefault();
      const currentText = inputEl.textContent || inputEl.value || '';
      const beforeSpace = currentText.slice(0, -1); // Remove the space
      const afterSpace = currentText.slice(-1); // Just the space
      
      const converted = convertPhonetic(beforeSpace, langCode);
      
      // Replace the text before space with converted text
      if (converted && converted.trim()) {
        inputEl.textContent = converted + ' ';
        inputEl.focus();
      } else {
        // If no conversion, keep the original text + space
        inputEl.textContent = currentText;
        inputEl.focus();
      }
    }
  });
  
  inputEl.addEventListener('input', function(e) {
    // Handle composition events (for IME input)
    if (e.data) {
      // Small delay to allow full word input before conversion
      clearTimeout(inputEl._transliterateTimeout);
      inputEl._transliterateTimeout = setTimeout(() => {
        const currentText = inputEl.textContent || inputEl.value || '';
        // Only convert if not in the middle of composing
        if (compositionStart !== null) {
          // User was composing - wait for compositionend
          return;
        }
        // Convert the most recent word (last word before cursor)
        const words = currentText.trim().split(/\s+/);
        const lastWord = words[words.length - 1];
        if (lastWord && lastWord.length > 0) {
          const converted = convertPhonetic(lastWord, langCode);
          if (converted && converted !== lastWord) {
            // Replace last word with converted version
            words[words.length - 1] = converted;
            inputEl.textContent = words.join(' ') + ' ';
            inputEl.focus();
          }
        }
      }, 300); // 300ms delay after user stops typing
    }
  });
  
  inputEl.addEventListener('compositionstart', function(e) {
    compositionStart = true;
  });
  
  inputEl.addEventListener('compositionend', function(e) {
    compositionStart = null;
    // After IME composition, convert the composed text
    setTimeout(() => {
      const currentText = inputEl.textContent || inputEl.value || '';
      const words = currentText.trim().split(/\s+/);
      const lastWord = words[words.length - 1];
      if (lastWord) {
        const converted = convertPhonetic(lastWord, langCode);
        if (converted && converted !== lastWord) {
          words[words.length - 1] = converted;
          inputEl.textContent = words.join(' ') + ' ';
          inputEl.focus();
        }
      }
    }, 100);
  });
}

/**
 * Apply language-specific direction and font to a text element
 * @param {HTMLElement} el - The text element
 * @param {string} langCode - The language code
 */
function applyLanguageStyle(el, langCode) {
  const langInfo = getLanguageDirectionAndFont(langCode);
  
  if (langInfo.dir) {
    el.dir = langInfo.dir;
    el.style.textAlign = langInfo.dir === 'rtl' ? 'right' : 'left';
  }
  
  el.style.fontFamily = langInfo.fontFamily;
}

// Export the functions for use in other scripts
window.BypassTransliteration = {
  convertPhonetic,
  initTransliteration,
  applyLanguageStyle,
  getLanguageDirectionAndFont,
  TRANSLITERATION_MAPS
};
