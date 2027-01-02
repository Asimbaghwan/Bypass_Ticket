/**
 * Lightweight interface translations (English, Hindi, Arabic with RTL).
 * Translates static interface text/attributes as well as dynamic toasts,
 * banners, tool hints and status lines via exact strings + pattern rules.
 */
import { els } from './dom.js';
import { DICT } from './i18n-data.js';

const STORAGE_KEY = 'bypass-lang';
const SUPPORTED = ['en', 'hi', 'ar'];

// Dynamic strings: regex + language templates. $1..$n refer to capture groups.
// A template may also be a function (match, lang) for lookups inside a group.
// Order matters: specific project/export summaries must stay before the generic
// `(.+) · page N of M` / `pages · ...` rules near the bottom of this list.
const PATTERNS = [
  { re: /^Page deleted\s*·\s*(\d+) page(s?) left$/, hi: 'पेज हटाया गया · $1 पेज शेष', ar: 'تم حذف الصفحة · تبقّت $1 صفحة' },
  { re: /^Page duplicated\s*·\s*now (\d+) pages$/, hi: 'पेज डुप्लिकेट हुआ · अब $1 पेज', ar: 'تم تكرار الصفحة · الآن $1 صفحات' },
  { re: /^Blank page added\s*·\s*now (\d+) pages$/, hi: 'खाली पेज जोड़ा गया · अब $1 पेज', ar: 'تمت إضافة صفحة فارغة · الآن $1 صفحات' },
  { re: /^Added (\d+) page(s?) from (.+)$/, hi: '$3 से $1 पेज जोड़े गए', ar: 'تمت إضافة $1 صفحة من $3' },
  { re: /^Added "(.+)"\s*[—–-]\s*drag to move, corner to resize\.$/, hi: '"$1" जोड़ा गया — मूव करने के लिए खींचें, आकार बदलने के लिए कोना।', ar: 'تمت إضافة "$1" — اسحب للتحريك، والزاوية لتغيير الحجم.' },
  { re: /^(PNG|JPG) images · (.+)$/, hi: '$1 इमेज · $2', ar: 'صور $1 · $2' },
  { re: /^Could not download the (.+) OCR pack\.$/, hi: (m) => `${dictLookup('hi', m[1])} OCR पैक डाउनलोड नहीं हो सका।`, ar: (m) => `تعذّر تنزيل حزمة OCR للغة ${dictLookup('ar', m[1])}.` },
  { re: /^Added (\d+) page(s?)$/, hi: '$1 पेज जोड़े गए', ar: 'تمت إضافة $1 صفحة' },
  { re: /^OCR language set to (.+)\.$/, hi: (m) => `OCR भाषा ${dictLookup('hi', m[1])} पर सेट की गई।`, ar: (m) => `تم ضبط لغة OCR على ${dictLookup('ar', m[1])}.` },
  { re: /^Copied (\d+) object(s?)\.$/, hi: '$1 ऑब्जेक्ट कॉपी किए गए।', ar: 'تم نسخ $1 كائن.' },
  { re: /^Pasted (\d+) object(s?)\.$/, hi: '$1 ऑब्जेक्ट पेस्ट किए गए।', ar: 'تم لصق $1 كائن.' },
  { re: /^Duplicated (\d+) object(s?)\.$/, hi: '$1 ऑब्जेक्ट डुप्लिकेट किए गए।', ar: 'تم تكرار $1 كائن.' },
  { re: /^(.+) added\s*[—–-]\s*drag to move, corner to resize\.$/, hi: (m) => `${dictLookup('hi', m[1])} जोड़ा गया — मूव करने के लिए खींचें, आकार बदलने के लिए कोना।`, ar: (m) => `تمت إضافة ${dictLookup('ar', m[1])} — اسحب للتحريك، والزاوية لتغيير الحجم.` },
  { re: /^(.+) tool active — click the page to place it · Drag to move · Corner to resize$/, hi: (m) => `${dictLookup('hi', m[1])} टूल सक्रिय — रखने के लिए पेज पर क्लिक करें · मूव करने के लिए खींचें · आकार के लिए कोना`, ar: (m) => `أداة ${dictLookup('ar', m[1])} نشطة — انقر على الصفحة لوضعها · اسحب للتحريك · الزاوية لتغيير الحجم` },
  { re: /^Exported pages (\d+)[–-](\d+) as PDF$/, hi: 'पेज $1-$2 को PDF के रूप में एक्सपोर्ट किया गया', ar: 'تم تصدير الصفحات $1-$2 بصيغة PDF' },
  { re: /^Saved ZIP with (\d+) page(s?)$/, hi: '$1 पेज की ZIP सेव की गई', ar: 'تم حفظ ZIP يحتوي على $1 صفحة' },
  { re: /^Saved clean (A4|Letter) PDF$/, hi: (m) => `साफ़ ${m[1] === 'Letter' ? dictLookup('hi', 'Letter') : m[1]} PDF सेव किया गया`, ar: (m) => `تم حفظ PDF نظيف بمقاس ${m[1] === 'Letter' ? dictLookup('ar', 'Letter') : m[1]}` },
  { re: /^Saved (\d+) clean (PNG|JPG) image(s?)$/, hi: '$1 साफ़ $2 इमेज सेव की गईं', ar: 'تم حفظ $1 صورة $2 نظيفة' },
  { re: /^Removed (.+) OCR pack from this device\.$/, hi: (m) => `${dictLookup('hi', m[1])} OCR पैक इस डिवाइस से हटा दिया गया।`, ar: (m) => `تمت إزالة حزمة OCR للغة ${dictLookup('ar', m[1])} من هذا الجهاز.` },
  { re: /^(.+) OCR pack saved for offline use\.$/, hi: (m) => `${dictLookup('hi', m[1])} OCR पैक ऑफ़लाइन उपयोग के लिए सेव हो गया।`, ar: (m) => `تم حفظ حزمة OCR للغة ${dictLookup('ar', m[1])} للاستخدام دون اتصال.` },
  { re: /^(.+) is already available offline\.$/, hi: (m) => `${dictLookup('hi', m[1])} पहले से ऑफ़लाइन उपलब्ध है।`, ar: (m) => `${dictLookup('ar', m[1])} متاحة بالفعل دون اتصال.` },
  { re: /^(\d+) PDF form field(s?) detected — click a box to fill it\.$/, hi: '$1 PDF फ़ॉर्म फ़ील्ड मिलीं — भरने के लिए बॉक्स पर क्लिक करें।', ar: 'تم اكتشاف $1 حقل نموذج PDF — انقر على المربع لتعبئته.' },
  { re: /^Opened ["“](.+?)["”]\.$/, hi: '“$1” खोला गया।', ar: 'تم فتح “$1”.' },
  { re: /^Saved "(.+)" as a preset\.$/, hi: '"$1" को प्रीसेट के रूप में सेव किया गया।', ar: 'تم حفظ "$1" كإعداد مسبق.' },
  { re: /^Undone: (.+)$/, hi: (m) => `पूर्ववत किया: ${dictLookup('hi', m[1])}`, ar: (m) => `تم التراجع: ${dictLookup('ar', m[1])}` },
  { re: /^Redone: (.+)$/, hi: (m) => `फिर से किया: ${dictLookup('hi', m[1])}`, ar: (m) => `تمت الإعادة: ${dictLookup('ar', m[1])}` },
  { re: /^(\d+) unsupported files? (?:was|were) skipped\.$/, hi: '$1 असमर्थित फ़ाइलें छोड़ी गईं।', ar: 'تم تخطي $1 ملف غير مدعوم.' },
  { re: /^Batch finished\s*[—–-]\s*(\d+) files? failed\.$/, hi: 'बैच पूरा — $1 फ़ाइलें विफल रहीं।', ar: 'انتهت الدفعة — فشل $1 ملف.' },
  { re: /^Detected (\d+) fields?$/, hi: '$1 फ़ील्ड मिलीं', ar: 'تم اكتشاف $1 حقل' },
  { re: /^Inserted (\d+) fields?$/, hi: '$1 फ़ील्ड जोड़ी गईं', ar: 'تم إدراج $1 حقل' },
  { re: /^Insert All \((\d+)\)$/, hi: 'सभी जोड़ें ($1)', ar: 'إدراج الكل ($1)' },
  { re: /^Loading bundled OCR pack: (.+)…$/, hi: (m) => `शामिल OCR पैक लोड हो रहा है: ${dictLookup('hi', m[1])}…`, ar: (m) => `جارٍ تحميل حزمة OCR المضمّنة: ${dictLookup('ar', m[1])}…` },
  { re: /^Loading cached OCR language pack: (.+)…$/, hi: (m) => `कैश्ड OCR भाषा पैक लोड हो रहा है: ${dictLookup('hi', m[1])}…`, ar: (m) => `جارٍ تحميل حزمة لغة OCR المحفوظة: ${dictLookup('ar', m[1])}…` },
  { re: /^Downloading OCR language pack: (.+)…$/, hi: (m) => `OCR भाषा पैक डाउनलोड हो रहा है: ${dictLookup('hi', m[1])}…`, ar: (m) => `جارٍ تنزيل حزمة لغة OCR: ${dictLookup('ar', m[1])}…` },
  { re: /^OCR language pack for (.+) could not load$/, hi: (m) => `${dictLookup('hi', m[1])} के लिए OCR भाषा पैक लोड नहीं हो सका`, ar: (m) => `تعذّر تحميل حزمة لغة OCR للغة ${dictLookup('ar', m[1])}` },
  { re: /^OCR language pack could not load$/, hi: 'OCR भाषा पैक लोड नहीं हो सका', ar: 'تعذّر تحميل حزمة لغة OCR' },
  { re: /^Click a word to match its size and position using (.+) OCR\. Smart fields can scan pages for invoice data\.$/, hi: (m) => `शब्द का आकार और स्थिति मिलाने के लिए उस पर क्लिक करें, ${dictLookup('hi', m[1])} OCR से। स्मार्ट फ़ील्ड पेजों में इनवॉइस डेटा खोज सकती हैं।`, ar: (m) => `انقر على كلمة لمطابقة حجمها وموضعها باستخدام OCR للغة ${dictLookup('ar', m[1])}. يمكن للحقول الذكية فحص الصفحات بحثاً عن بيانات الفاتورة.` },
  { re: /^Pages (\d+)[–-](\d+) of (\d+)…$/, hi: 'पेज $1–$2 / $3…', ar: 'الصفحات $1–$2 من $3…' },
  { re: /^Starting page 1 of (\d+)…$/, hi: 'पेज 1 / $1 शुरू हो रहा है…', ar: 'بدء الصفحة 1 من $1…' },
  { re: /^Capturing page (\d+) of (\d+)$/, hi: 'पेज $1 / $2 कैप्चर हो रहा है', ar: 'جارٍ التقاط الصفحة $1 من $2' },
  { re: /^OCR page (\d+) of (\d+)$/, hi: 'OCR पेज $1 / $2', ar: 'OCR للصفحة $1 من $2' },
  { re: /^Adding page (\d+) of (\d+) to ZIP$/, hi: 'ZIP में पेज $1 / $2 जोड़ा जा रहा है', ar: 'إضافة الصفحة $1 من $2 إلى ZIP' },
  { re: /^Saving (PNG|JPG) · page (\d+) of (\d+)$/, hi: '$1 सेव हो रहा है · पेज $2 / $3', ar: 'حفظ $1 · الصفحة $2 من $3' },
  { re: /^Saved locally · (.+)$/, hi: 'स्थानीय रूप से सेव · $1', ar: 'تم الحفظ محلياً · $1' },
  { re: /^(\d+) page(s?) · combined$/, hi: '$1 पेज · संयुक्त', ar: '$1 صفحة · مدمجة' },
  { re: /^(\d+) page(s?) · PDF$/, hi: '$1 पेज · PDF', ar: '$1 صفحة · PDF' },
  { re: /^Combined PDF · (\d+) page(s?)$/, hi: 'संयुक्त PDF · $1 पेज', ar: 'PDF مدمج · $1 صفحة' },
  { re: /^(PNG|JPG) · page (\d+)$/, hi: '$1 · पेज $2', ar: '$1 · صفحة $2' },
  { re: /^(\d+) pages? · (\d+) OCR words in invisible text layer( · Unicode script fonts embedded)?(?: · (\d+) unsupported words? skipped)? · (.+)$/, hi: (m) => `${m[1]} पेज · अदृश्य टेक्स्ट लेयर में ${m[2]} OCR शब्द${m[3] ? ' · Unicode स्क्रिप्ट फ़ॉन्ट एम्बेड किए गए' : ''}${m[4] ? ` · ${m[4]} असमर्थित शब्द छोड़े गए` : ''} · ${m[5]}`, ar: (m) => `${m[1]} صفحة · ${m[2]} كلمة OCR في طبقة نص غير مرئية${m[3] ? ' · خطوط Unicode مضمّنة' : ''}${m[4] ? ` · تم تخطي ${m[4]} كلمة غير مدعومة` : ''} · ${m[5]}` },
  { re: /^(\d+) pages? · (\d+) edits? · (.+)$/, hi: '$1 पेज · $2 बदलाव · $3', ar: '$1 صفحة · $2 تعديلات · $3' },
  { re: /^(.+) · OCR page (\d+) of (\d+)$/, hi: (m) => `${dictLookup('hi', m[1])} · OCR पेज ${m[2]} / ${m[3]}`, ar: (m) => `${dictLookup('ar', m[1])} · صفحة OCR ${m[2]} من ${m[3]}` },
  { re: /^(.+) · page (\d+) of (\d+)$/, hi: (m) => `${dictLookup('hi', m[1])} · पेज ${m[2]} / ${m[3]}`, ar: (m) => `${dictLookup('ar', m[1])} · صفحة ${m[2]} من ${m[3]}` },
  { re: /^(\d+) page(s?) · (portrait|landscape) · metadata cleaned · (.+)$/, hi: (m) => `${m[1]} पेज · ${dictLookup('hi', m[3])} · मेटाडेटा साफ़ · ${m[4]}`, ar: (m) => `${m[1]} صفحة · ${dictLookup('ar', m[3])} · تم تنظيف البيانات الوصفية · ${m[4]}` },
  { re: /^(\d+) page(s?) · (.+) · metadata cleaned · (.+)$/, hi: '$1 पेज · $3 · मेटाडेटा साफ़ · $4', ar: '$1 صفحة · $3 · تم تنظيف البيانات الوصفية · $4' },
  { re: /^(\d+) page(s?) · (.+) · (.+)$/, hi: '$1 पेज · $3 · $4', ar: '$1 صفحة · $3 · $4' },
  { re: /^Go to page (\d+)$/, hi: 'पेज $1 पर जाएँ', ar: 'الانتقال إلى الصفحة $1' },
  { re: /^(Move page up|Move page down|Rotate page 90°|Duplicate page|Delete page) \(page (\d+)\)$/, hi: (m) => `${dictLookup('hi', m[1])} (पेज ${m[2]})`, ar: (m) => `${dictLookup('ar', m[1])} (الصفحة ${m[2]})` },
  { re: /^Document page (\d+)$/, hi: 'दस्तावेज़ पेज $1', ar: 'صفحة المستند $1' },
  { re: /^PDF page (\d+)$/, hi: 'PDF पेज $1', ar: 'صفحة PDF $1' },
  { re: /^(\d+) downloaded packs? cached offline · (.+) used on this device$/, hi: '$1 डाउनलोडेड पैक ऑफ़लाइन कैश में · इस डिवाइस पर $2 उपयोग', ar: '$1 حزمة منزّلة محفوظة دون اتصال · $2 مستخدمة على هذا الجهاز' },
  { re: /^(\d+) downloaded packs? cached offline$/, hi: '$1 डाउनलोडेड पैक ऑफ़लाइन कैश में', ar: '$1 حزمة منزّلة محفوظة دون اتصال' },
  { re: /^OCR: (.+?) \((offline|cached offline|downloads once|download needed)\)$/, hi: (m) => `OCR: ${dictLookup('hi', m[1])} (${ocrStatusLabel('hi', m[2])})`, ar: (m) => `OCR: ${dictLookup('ar', m[1])} (${ocrStatusLabel('ar', m[2])})` },
  { re: /^Downloading… (\d+)%$/, hi: 'डाउनलोड हो रहा है… $1%', ar: 'جارٍ التنزيل… $1%' },
  { re: /^Delete saved project (.+)$/, hi: 'सेव प्रोजेक्ट $1 हटाएँ', ar: 'حذف المشروع المحفوظ $1' },
  { re: /^Delete preset (.+)$/, hi: 'प्रीसेट $1 हटाएँ', ar: 'حذف الإعداد المسبق $1' },
  { re: /^Add (.+) to the current page$/, hi: 'वर्तमान पेज में $1 जोड़ें', ar: 'إضافة $1 إلى الصفحة الحالية' },
  { re: /^Uploaded document page (\d+)$/, hi: 'अपलोड किया गया दस्तावेज़ पेज $1', ar: 'صفحة المستند المرفوع $1' },
  { re: /^Reading page (\d+) with OCR…$/, hi: 'पेज $1 को OCR से पढ़ा जा रहा है…', ar: 'جارٍ قراءة الصفحة $1 باستخدام OCR…' },
  { re: /^Found (\d+) fields?\. Uncheck any you do not want to insert\.$/, hi: '$1 फ़ील्ड मिलीं। जो नहीं जोड़ना चाहते उन्हें अनचेक करें।', ar: 'تم العثور على $1 حقل. أزل التحديد عما لا تريد إدراجه.' },
  { re: /^Today — (.+)$/, hi: 'आज — $1', ar: 'اليوم — $1' },
  { re: /^Undo (.+)$/, hi: (m) => `${dictLookup('hi', m[1])} पूर्ववत करें`, ar: (m) => `تراجع عن ${dictLookup('ar', m[1])}` },
  { re: /^Redo (.+)$/, hi: (m) => `${dictLookup('hi', m[1])} फिर से करें`, ar: (m) => `إعادة ${dictLookup('ar', m[1])}` },
  { re: /^(\d+) shapes?$/, hi: '$1 आकृतियाँ', ar: '$1 أشكال' },
  { re: /^(\d+) text objects?$/, hi: '$1 टेक्स्ट ऑब्जेक्ट', ar: '$1 كائنات نصية' },
  { re: /^Processing (\d+) of (\d+): (.+)$/, hi: (m) => `${m[1]} / ${m[2]} प्रोसेस हो रहा है: ${m[3]}`, ar: (m) => `جارٍ معالجة ${m[1]} من ${m[2]}: ${m[3]}` },
  { re: /^Remove (.+)$/, hi: (m) => `${m[1]} हटाएँ`, ar: (m) => `إزالة ${m[1]}` },
  { re: /^(\d+) files? selected$/, hi: '$1 फ़ाइलें चुनी गईं', ar: (m) => (m[1] === '1' ? 'ملف واحد محدد' : `${m[1]} ملفات محددة`) },
  { re: /^Finished with (\d+) failed files?\.$/, hi: '$1 फ़ाइलें विफल रहीं।', ar: (m) => (m[1] === '1' ? 'انتهى مع فشل ملف واحد.' : `انتهى مع فشل ${m[1]} ملفات.`) },
  { re: /^Done — (\d+) outputs? downloaded\.$/, hi: (m) => (m[1] === '1' ? 'हो गया — 1 आउटपुट डाउनलोड हुआ।' : `हो गया — ${m[1]} आउटपुट डाउनलोड हुए।`), ar: (m) => (m[1] === '1' ? 'تم — نُزّل مخرج واحد.' : `تم — نُزّلت ${m[1]} مخرجات.`) },
  { re: /^Download failed \((\d+)\)\.$/, hi: 'डाउनलोड विफल ($1)।', ar: 'فشل التنزيل ($1).' },
  { re: /^Could not load Unicode font (.+)\.$/, hi: 'Unicode फ़ॉन्ट $1 लोड नहीं हो सका।', ar: 'تعذّر تحميل خط Unicode $1.' },
  { re: /^You're using the Bypass desktop app for (.+)\. It runs fully on this device and works offline\.$/, hi: (m) => `आप ${m[1]} के लिए Bypass डेस्कटॉप ऐप इस्तेमाल कर रहे हैं। यह पूरी तरह इसी डिवाइस पर चलता है और ऑफ़लाइन काम करता है।`, ar: (m) => `أنت تستخدم تطبيق Bypass لسطح المكتب على ${m[1]}. يعمل بالكامل على هذا الجهاز ودون اتصال.` },
  { re: /^Native Google sign-in could not be initialized\. Check the (iOS|Android) OAuth configuration\.$/, hi: 'नेटिव Google साइन-इन शुरू नहीं हो सका। $1 OAuth कॉन्फ़िगरेशन जाँचें।', ar: 'تعذّرت تهيئة تسجيل الدخول الأصلي عبر Google. تحقق من إعداد OAuth لنظام $1.' },
  { re: /^Local dev \((.+)\): if the Google button is blank or requests return 403, add (.+) to Google Cloud Console → Credentials → Bypass Ticket Web → Authorized JavaScript origins, then wait a few minutes\. Demo mode needs no Google setup\.$/, hi: (m) => `लोकल डेव (${m[1]}): अगर Google बटन खाली है या अनुरोध 403 लौटाते हैं, तो ${m[2]} को Google Cloud Console → Credentials → Bypass Ticket Web → Authorized JavaScript origins में जोड़ें और कुछ मिनट प्रतीक्षा करें। डेमो मोड के लिए Google सेटअप की ज़रूरत नहीं।`, ar: (m) => `تطوير محلي (${m[1]}): إذا كان زر Google فارغاً أو أعادت الطلبات 403، فأضف ${m[2]} إلى Google Cloud Console → Credentials → Bypass Ticket Web → Authorized JavaScript origins ثم انتظر بضع دقائق. لا يحتاج وضع العرض التجريبي إلى إعداد Google.` },
];

function dictLookup(lang, text) {
  return DICT[lang]?.[text] || text;
}

function ocrStatusLabel(lang, status) {
  const labels = {
    hi: { offline: 'ऑफ़लाइन', 'cached offline': 'कैश में ऑफ़लाइन', 'downloads once': 'एक बार डाउनलोड', 'download needed': 'डाउनलोड ज़रूरी' },
    ar: { offline: 'دون اتصال', 'cached offline': 'محفوظة دون اتصال', 'downloads once': 'تنزيل لمرة واحدة', 'download needed': 'يلزم التنزيل' },
  };
  return labels[lang]?.[status] || status;
}

function fmt(template, match, lang) {
  if (typeof template === 'function') return template(match, lang);
  return template.replace(/\$(\d)/g, (_, index) => match[Number(index)] ?? '');
}

function translateCore(core, lang) {
  const exact = DICT[lang]?.[core];
  if (exact) return exact;
  for (const rule of PATTERNS) {
    const match = rule.re.exec(core);
    if (match && rule[lang]) return fmt(rule[lang], match, lang);
  }
  return core;
}

/** Translate a plain UI string for the active language (preserves whitespace). */
export function translateText(text, lang = currentLang) {
  const value = String(text ?? '');
  if (!lang || lang === 'en') return value;
  const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(value);
  if (!match || !match[2]) return value;
  const core = match[2].replace(/\s+/g, ' ');
  const translated = translateCore(core, lang);
  if (translated === core) return value;
  return `${match[1]}${translated}${match[3]}`;
}

const TRANSLATE_ATTRS = ['data-tip', 'title', 'placeholder', 'aria-label', 'label', 'alt'];
const SKIP_SELECTOR =
  'script, style, noscript, textarea, [contenteditable="true"], .annotation, .doc-object, #fileName, #smartBody, #objectsList, #phoneticChip, #langSelect option, #langSelectHelp option, [data-i18n-skip]';
// Attributes on editable/annotation/object elements are app-supplied labels, not user content.
const ATTR_SKIP_SELECTOR =
  'script, style, noscript, textarea, #smartBody, #objectsList, #phoneticChip, #langSelect option, #langSelectHelp option, [data-i18n-skip]';

let currentLang = 'en';
const textRecords = new WeakMap();
const attrRecords = new WeakMap();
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
  const current = node.nodeValue || '';
  let record = textRecords.get(node);
  if (!record) {
    record = { original: current, rendered: current };
    textRecords.set(node, record);
  } else if (current !== record.rendered) {
    // The app replaced this text node's value while we were observing it.
    record.original = current;
  }
  const next = lang === 'en' ? record.original : translateText(record.original, lang);
  record.rendered = next;
  if (current !== next) node.nodeValue = next;
}

function translateAttributes(element, lang) {
  if (!element || element.nodeType !== 1) return;
  let records = attrRecords.get(element);
  if (!records) {
    records = new Map();
    attrRecords.set(element, records);
  }
  TRANSLATE_ATTRS.forEach((attr) => {
    if (!element.hasAttribute(attr)) return;
    const current = element.getAttribute(attr) || '';
    let record = records.get(attr);
    if (!record) {
      record = { original: current, rendered: current };
      records.set(attr, record);
    } else if (current !== record.rendered) {
      record.original = current;
    }
    const next = lang === 'en' ? record.original : translateText(record.original, lang);
    record.rendered = next;
    if (current !== next) element.setAttribute(attr, next);
  });
}

function processRoot(root, lang) {
  if (!root) return;
  if (root.nodeType === 3) {
    const parent = root.parentElement;
    if (parent && !parent.closest(SKIP_SELECTOR)) translateTextNode(root, lang);
    return;
  }
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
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
    node = walker.nextNode();
  }
  const attrSelector = TRANSLATE_ATTRS.map((attr) => `[${attr}]`).join(',');
  if (root.nodeType === 1) {
    if (root.matches(attrSelector) && !root.closest(ATTR_SKIP_SELECTOR)) translateAttributes(root, lang);
    root.querySelectorAll(attrSelector).forEach((element) => {
      if (!element.closest(ATTR_SKIP_SELECTOR)) translateAttributes(element, lang);
    });
  } else {
    root.querySelectorAll(attrSelector).forEach((element) => {
      if (!element.closest(ATTR_SKIP_SELECTOR)) translateAttributes(element, lang);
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
      if (mutation.type === 'characterData') {
        const parent = mutation.target.parentElement;
        if (parent && !parent.closest(SKIP_SELECTOR) && mutation.target.nodeValue?.trim()) {
          translateTextNode(mutation.target, currentLang);
        }
        return;
      }
      if (mutation.type === 'attributes') {
        const element = mutation.target;
        if (element && element.nodeType === 1 && !element.closest(ATTR_SKIP_SELECTOR)) {
          translateAttributes(element, currentLang);
        }
        return;
      }
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1 || node.nodeType === 3) processRoot(node, currentLang);
        });
      }
    });
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: TRANSLATE_ATTRS,
  });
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
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  processRoot(document.body, next);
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
