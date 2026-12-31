/**
 * Lightweight interface translations (English, Hindi, Arabic with RTL).
 * Walks static interface text and attributes, keeping user content untouched.
 */
import { els } from './dom.js';

const STORAGE_KEY = 'bypass-lang';
const SUPPORTED = ['en', 'hi', 'ar'];

const DICT = {
  hi: {
    'Your ideas, in their best form': 'आपके विचार, अपने सर्वोत्तम रूप में',
    'Bypass Document': 'Bypass दस्तावेज़',
    Studio: 'स्टूडियो',
    'Get started': 'शुरू करें',
    'Continue with Google': 'Google से जारी रखें',
    'Try demo — no sign-in': 'डेमो आज़माएँ — साइन-इन नहीं',
    'Install app': 'ऐप इंस्टॉल करें',
    'All tools': 'सभी टूल',
    'Combine PDFs': 'PDF जोड़ें',
    Redact: 'रेडैक्ट',
    Sign: 'हस्ताक्षर',
    'Hindi typing': 'हिंदी टाइपिंग',
    'Invoice fields': 'इनवॉइस फ़ील्ड',
    'Privacy Policy': 'गोपनीयता नीति',
    'Terms of Service': 'सेवा की शर्तें',
    'Help & contact': 'मदद और संपर्क',
    'Upload PDF or Document Image to Begin': 'शुरू करने के लिए PDF या दस्तावेज़ इमेज अपलोड करें',
    'Choose a file': 'फ़ाइल चुनें',
    'Your workspace': 'आपका वर्कस्पेस',
    'Annotate with clarity.': 'स्पष्टता के साथ एनोटेट करें।',
    Upload: 'अपलोड',
    'Sign out': 'साइन आउट',
    Export: 'एक्सपोर्ट',
    PDF: 'PDF',
    Images: 'इमेज',
    More: 'अधिक',
    'A4 · Portrait': 'A4 · पोर्ट्रेट',
    'A4 · Landscape': 'A4 · लैंडस्केप',
    'Letter · Portrait': 'Letter · पोर्ट्रेट',
    'Letter · Landscape': 'Letter · लैंडस्केप',
    'Searchable PDF · OCR': 'सर्च करने योग्य PDF · OCR',
    'PNG · Current page': 'PNG · वर्तमान पेज',
    'PNG · All pages': 'PNG · सभी पेज',
    'JPG · Current page': 'JPG · वर्तमान पेज',
    'JPG · All pages': 'JPG · सभी पेज',
    'ZIP · All pages (JPG)': 'ZIP · सभी पेज (JPG)',
    Print: 'प्रिंट',
    'Share PDF': 'PDF शेयर करें',
    Select: 'चुनें',
    'Text tool': 'टेक्स्ट टूल',
    'Edit text': 'टेक्स्ट संपादित करें',
    Signature: 'हस्ताक्षर',
    Shapes: 'आकृतियाँ',
    Highlight: 'हाइलाइट',
    Whiteout: 'व्हाइटआउट',
    'Stamps & presets': 'स्टैम्प और प्रीसेट',
    Duplicate: 'डुप्लिकेट',
    Delete: 'हटाएँ',
    Copy: 'कॉपी',
    Paste: 'पेस्ट',
    Undo: 'पूर्ववत करें',
    Redo: 'फिर से करें',
    'Dark theme': 'डार्क थीम',
    'Help & shortcuts': 'मदद और शॉर्टकट',
    Pages: 'पेज',
    'Annotations & objects': 'एनोटेशन और ऑब्जेक्ट',
    'Smart fields': 'स्मार्ट फ़ील्ड',
    Projects: 'प्रोजेक्ट',
    'Batch convert': 'बैच कन्वर्ट',
    'Added on export': 'एक्सपोर्ट पर जोड़ा जाएगा',
    'Page numbers': 'पेज नंबर',
    Watermark: 'वॉटरमार्क',
    'Header / footer': 'हेडर / फुटर',
    None: 'कोई नहीं',
    'CONFIDENTIAL header': 'CONFIDENTIAL हेडर',
    'DRAFT header': 'DRAFT हेडर',
    'File name + date': 'फ़ाइल नाम + तारीख़',
    '+ Blank page': '+ खाली पेज',
    'Merge PDF / image…': 'PDF / इमेज जोड़ें…',
    'Export pages': 'पेज एक्सपोर्ट करें',
    Fit: 'फ़िट',
    'Need help?': 'मदद चाहिए?',
    'Quick guide': 'त्वरित गाइड',
    'How to use Bypass Studio': 'Bypass Studio का उपयोग कैसे करें',
    'Email support': 'ईमेल सहायता',
    'Interface language': 'इंटरफ़ेस भाषा',
    Language: 'भाषा',
  },
  ar: {
    'Your ideas, in their best form': 'أفكارك، في أفضل صورها',
    'Bypass Document': 'مستند Bypass',
    Studio: 'ستوديو',
    'Get started': 'ابدأ الآن',
    'Continue with Google': 'المتابعة باستخدام Google',
    'Try demo — no sign-in': 'جرّب العرض التجريبي — بدون تسجيل دخول',
    'Install app': 'تثبيت التطبيق',
    'All tools': 'كل الأدوات',
    'Combine PDFs': 'دمج ملفات PDF',
    Redact: 'حجب المعلومات',
    Sign: 'التوقيع',
    'Hindi typing': 'الكتابة بالهندية',
    'Invoice fields': 'حقول الفاتورة',
    'Privacy Policy': 'سياسة الخصوصية',
    'Terms of Service': 'شروط الخدمة',
    'Help & contact': 'المساعدة والتواصل',
    'Upload PDF or Document Image to Begin': 'ارفع ملف PDF أو صورة مستند للبدء',
    'Choose a file': 'اختر ملفاً',
    'Your workspace': 'مساحة العمل',
    'Annotate with clarity.': 'دوّن بوضوح.',
    Upload: 'رفع',
    'Sign out': 'تسجيل الخروج',
    Export: 'تصدير',
    PDF: 'PDF',
    Images: 'الصور',
    More: 'المزيد',
    'A4 · Portrait': 'A4 · عمودي',
    'A4 · Landscape': 'A4 · أفقي',
    'Letter · Portrait': 'Letter · عمودي',
    'Letter · Landscape': 'Letter · أفقي',
    'Searchable PDF · OCR': 'PDF قابل للبحث · OCR',
    'PNG · Current page': 'PNG · الصفحة الحالية',
    'PNG · All pages': 'PNG · كل الصفحات',
    'JPG · Current page': 'JPG · الصفحة الحالية',
    'JPG · All pages': 'JPG · كل الصفحات',
    'ZIP · All pages (JPG)': 'ZIP · كل الصفحات (JPG)',
    Print: 'طباعة',
    'Share PDF': 'مشاركة PDF',
    Select: 'تحديد',
    'Text tool': 'أداة النص',
    'Edit text': 'تحرير النص',
    Signature: 'التوقيع',
    Shapes: 'الأشكال',
    Highlight: 'تمييز',
    Whiteout: 'طمس بالأبيض',
    'Stamps & presets': 'الأختام والإعدادات',
    Duplicate: 'تكرار',
    Delete: 'حذف',
    Copy: 'نسخ',
    Paste: 'لصق',
    Undo: 'تراجع',
    Redo: 'إعادة',
    'Dark theme': 'الوضع الداكن',
    'Help & shortcuts': 'المساعدة والاختصارات',
    Pages: 'الصفحات',
    'Annotations & objects': 'التعليقات والكائنات',
    'Smart fields': 'الحقول الذكية',
    Projects: 'المشاريع',
    'Batch convert': 'تحويل بالجملة',
    'Added on export': 'يُضاف عند التصدير',
    'Page numbers': 'أرقام الصفحات',
    Watermark: 'العلامة المائية',
    'Header / footer': 'رأس / تذييل الصفحة',
    None: 'بدون',
    'CONFIDENTIAL header': 'رأس CONFIDENTIAL',
    'DRAFT header': 'رأس DRAFT',
    'File name + date': 'اسم الملف + التاريخ',
    '+ Blank page': '+ صفحة فارغة',
    'Merge PDF / image…': 'دمج PDF / صورة…',
    'Export pages': 'تصدير الصفحات',
    Fit: 'ملاءمة',
    'Need help?': 'هل تحتاج مساعدة؟',
    'Quick guide': 'دليل سريع',
    'How to use Bypass Studio': 'كيفية استخدام Bypass Studio',
    'Email support': 'الدعم عبر البريد',
    'Interface language': 'لغة الواجهة',
    Language: 'اللغة',
  },
};

const TRANSLATE_ATTRS = ['data-tip', 'title', 'placeholder', 'aria-label'];
const SKIP_SELECTOR =
  'script, style, noscript, textarea, select, option, [contenteditable="true"], .annotation, .doc-object, #fileName, #projectsList, #smartBody, #batchResults, #objectsList, #pagesList, .toast-container, #bannerStack, #phoneticChip';

let currentLang = 'en';
const textOriginals = new WeakMap();
const attrOriginals = new WeakMap();
const translatedNodes = new Set();
let observer = null;

function getStoredLang() {
  const match = /[?&]lang=(hi|ar|en)\b/i.exec(window.location.search || '');
  if (match) return match[1].toLowerCase();
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED.includes(stored)) return stored;
  } catch {
    /* storage unavailable */
  }
  return 'en';
}

function translateTextNode(node, lang) {
  if (!textOriginals.has(node)) textOriginals.set(node, node.nodeValue);
  const original = textOriginals.get(node);
  const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(original);
  if (!match) return;
  const core = match[2].trim();
  if (!core) return;
  const translated = lang === 'en' ? core : DICT[lang]?.[core];
  node.nodeValue = `${match[1]}${translated || core}${match[3]}`;
}

function translateAttributes(element, lang) {
  if (!element || element.nodeType !== 1) return;
  let stored = attrOriginals.get(element);
  if (!stored) {
    stored = new Map();
    attrOriginals.set(element, stored);
  }
  TRANSLATE_ATTRS.forEach((attr) => {
    if (!element.hasAttribute(attr)) return;
    if (!stored.has(attr)) stored.set(attr, element.getAttribute(attr));
    const original = stored.get(attr);
    const translated = lang === 'en' ? original : DICT[lang]?.[original];
    element.setAttribute(attr, translated || original);
  });
}

function processRoot(root, lang) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let node = walker.nextNode();
  while (node) {
    translateTextNode(node, lang);
    translatedNodes.add(node);
    node = walker.nextNode();
  }
  const attrSelector = TRANSLATE_ATTRS.map((attr) => `[${attr}]`).join(',');
  if (root.nodeType === 1) {
    if (root.matches(attrSelector) && !root.closest(SKIP_SELECTOR)) translateAttributes(root, lang);
    root.querySelectorAll(attrSelector).forEach((element) => {
      if (!element.closest(SKIP_SELECTOR)) translateAttributes(element, lang);
    });
  }
}

function observeDynamic(lang) {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (lang === 'en' || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) processRoot(node, currentLang);
        else if (node.nodeType === 3) {
          const parent = node.parentElement;
          if (parent && !parent.closest(SKIP_SELECTOR) && node.nodeValue.trim()) {
            translateTextNode(node, currentLang);
          }
        }
      });
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function syncSelectors(lang) {
  ['langSelect', 'langSelectHelp'].forEach((id) => {
    const select = document.getElementById(id);
    if (select && select.value !== lang) select.value = lang;
  });
}

export function setLanguage(lang) {
  const next = SUPPORTED.includes(lang) ? lang : 'en';
  currentLang = next;
  const root = document.documentElement;
  root.lang = next;
  const rtl = next === 'ar';
  root.dir = rtl ? 'rtl' : 'ltr';
  root.classList.toggle('lang-rtl', rtl);
  root.classList.toggle('lang-hi', next === 'hi');
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage unavailable */
  }
  processRoot(els.loginScreen, next);
  processRoot(els.editorScreen, next);
  document.querySelectorAll('.modal-overlay').forEach((modal) => processRoot(modal, next));
  syncSelectors(next);
  observeDynamic(next);
  window.dispatchEvent(new CustomEvent('bypass:language-changed', { detail: { lang: next } }));
}

export function getLanguage() {
  return currentLang;
}

function initialize() {
  ['langSelect', 'langSelectHelp'].forEach((id) => {
    const select = document.getElementById(id);
    if (!select) return;
    select.addEventListener('change', () => setLanguage(select.value));
  });
  setLanguage(getStoredLang());
}

initialize();
