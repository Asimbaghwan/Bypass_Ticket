/**
 * Lightweight interface translations (English, Hindi, Arabic with RTL).
 * Translates static interface text/attributes as well as dynamic toasts,
 * banners, tool hints and status lines via exact strings + pattern rules.
 */
import { els } from './dom.js';

const STORAGE_KEY = 'bypass-lang';
const SUPPORTED = ['en', 'hi', 'ar'];

const DICT = {
  hi: {
    // Landing + navigation
    'Your ideas, in their best form': 'आपके विचार, अपने सर्वोत्तम रूप में',
    'Bypass Document': 'Bypass दस्तावेज़',
    Studio: 'स्टूडियो',
    'Bypass Document Studio': 'Bypass दस्तावेज़ स्टूडियो',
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
    'A calm, private space for your words': 'आपके शब्दों के लिए शांत, निजी जगह',
    // Upload + workspace
    'Upload PDF or Document Image to Begin': 'शुरू करने के लिए PDF या दस्तावेज़ इमेज अपलोड करें',
    'Choose a file': 'फ़ाइल चुनें',
    'Your workspace': 'आपका वर्कस्पेस',
    'Annotate with clarity.': 'स्पष्टता के साथ एनोटेट करें।',
    'Your original stays unchanged. Annotations are clearly marked in every export.': 'आपका मूल दस्तावेज़ अपरिवर्तित रहता है। हर एक्सपोर्ट में एनोटेशन स्पष्ट रूप से दिखते हैं।',
    'Upload a PDF or image document': 'PDF या इमेज दस्तावेज़ अपलोड करें',
    '(e.g., ID Cards, Forms, Invoices)': '(जैसे ID कार्ड, फ़ॉर्म, इनवॉइस)',
    'PDF, PNG or JPG · Files stay on this device': 'PDF, PNG या JPG · फ़ाइलें इसी डिवाइस पर रहती हैं',
    'Need to merge files first?': 'पहले फ़ाइलें जोड़नी हैं?',
    'Combine PDFs & images': 'PDF और इमेज जोड़ें',
    Upload: 'अपलोड',
    'Sign out': 'साइन आउट',
    Export: 'एक्सपोर्ट',
    PDF: 'PDF',
    Images: 'इमेज',
    More: 'अधिक',
    Offline: 'ऑफ़लाइन',
    'Click to rename document': 'दस्तावेज़ का नाम बदलने के लिए क्लिक करें',
    'Document filename': 'दस्तावेज़ फ़ाइल नाम',
    'Back to Upload': 'अपलोड पर वापस जाएँ',
    'Close document and upload another': 'दस्तावेज़ बंद करके दूसरा अपलोड करें',
    'Export PDF, image or print': 'PDF, इमेज एक्सपोर्ट करें या प्रिंट करें',
    'Export options': 'एक्सपोर्ट विकल्प',
    'User avatar': 'उपयोगकर्ता अवतार',
    // Export menu
    'A4 · Portrait': 'A4 · पोर्ट्रेट',
    'A4 · Landscape': 'A4 · लैंडस्केप',
    'Letter · Portrait': 'Letter · पोर्ट्रेट',
    'Letter · Landscape': 'Letter · लैंडस्केप',
    'Searchable PDF · OCR': 'सर्च करने योग्य PDF · OCR',
    'Adds an invisible text layer · A4 portrait': 'अदृश्य टेक्स्ट लेयर जोड़ता है · A4 पोर्ट्रेट',
    '210 × 297 mm · recommended': '210 × 297 मिमी · अनुशंसित',
    'Open the system print dialog': 'सिस्टम प्रिंट डायलॉग खोलें',
    'Uses device sharing, downloads if unsupported': 'डिवाइस शेयरिंग का उपयोग करता है, समर्थन न होने पर डाउनलोड करता है',
    'PNG · Current page': 'PNG · वर्तमान पेज',
    'PNG · All pages': 'PNG · सभी पेज',
    'JPG · Current page': 'JPG · वर्तमान पेज',
    'JPG · All pages': 'JPG · सभी पेज',
    'ZIP · All pages (JPG)': 'ZIP · सभी पेज (JPG)',
    Print: 'प्रिंट',
    'Share PDF': 'PDF शेयर करें',
    // Tools + properties
    Select: 'चुनें',
    'Select tool': 'चुनाव टूल',
    'Text tool': 'टेक्स्ट टूल',
    'Edit text': 'टेक्स्ट संपादित करें',
    Signature: 'हस्ताक्षर',
    Shapes: 'आकृतियाँ',
    'Shape tools': 'आकृति टूल',
    Highlight: 'हाइलाइट',
    Whiteout: 'व्हाइटआउट',
    'Stamps & presets': 'स्टैम्प और प्रीसेट',
    'Stamps and presets': 'स्टैम्प और प्रीसेट',
    Duplicate: 'डुप्लिकेट',
    Delete: 'हटाएँ',
    Copy: 'कॉपी',
    Paste: 'पेस्ट',
    Undo: 'पूर्ववत करें',
    Redo: 'फिर से करें',
    'Dark theme': 'डार्क थीम',
    'Light theme': 'लाइट थीम',
    Light: 'हल्का',
    Dark: 'गहरा',
    'Switch to light theme': 'लाइट थीम पर जाएँ',
    'Switch to dark theme': 'डार्क थीम पर जाएँ',
    'Help & shortcuts': 'मदद और शॉर्टकट',
    'Annotation tools': 'एनोटेशन टूल',
    'Drawing tools': 'ड्रॉइंग टूल',
    'Selection actions': 'चयन क्रियाएँ',
    'Selection properties': 'चयन गुण',
    'Text style': 'टेक्स्ट शैली',
    'Shape style': 'आकृति शैली',
    'Shape color': 'आकृति रंग',
    'Stroke width': 'स्ट्रोक चौड़ाई',
    'Font family': 'फ़ॉन्ट परिवार',
    'Font size': 'फ़ॉन्ट आकार',
    'Text color': 'टेक्स्ट रंग',
    'Text background': 'टेक्स्ट पृष्ठभूमि',
    'Text border': 'टेक्स्ट बॉर्डर',
    'Border color': 'बॉर्डर रंग',
    Bold: 'बोल्ड',
    'Left to right': 'बाएँ से दाएँ',
    'Right to left': 'दाएँ से बाएँ',
    Rectangle: 'आयत',
    'Circle / ellipse': 'वृत्त / दीर्घवृत्त',
    Arrow: 'तीर',
    'Check mark': 'चेक मार्क',
    'Duplicate selected': 'चयनित डुप्लिकेट करें',
    'Delete selected object': 'चयनित ऑब्जेक्ट हटाएँ',
    'Copy selected': 'चयनित कॉपी करें',
    'Paste objects': 'ऑब्जेक्ट पेस्ट करें',
    'Highlighter tool': 'हाइलाइटर टूल',
    'Whiteout tool': 'व्हाइटआउट टूल',
    'Redaction tool': 'रेडैक्शन टूल',
    'Rectangle tool': 'आयत टूल',
    'Circle tool': 'वृत्त टूल',
    'Arrow tool': 'तीर टूल',
    'Check mark tool': 'चेक मार्क टूल',
    'Toggle bold for selected annotation': 'चयनित एनोटेशन के लिए बोल्ड टॉगल करें',
    'Toggle border for selected text': 'चयनित टेक्स्ट के लिए बॉर्डर टॉगल करें',
    'Choose annotation text color': 'एनोटेशन टेक्स्ट रंग चुनें',
    'Choose annotation background color': 'एनोटेशन पृष्ठभूमि रंग चुनें',
    'Choose text border color': 'टेक्स्ट बॉर्डर रंग चुनें',
    'Choose shape color': 'आकृति रंग चुनें',
    'Left to right text direction': 'बाएँ से दाएँ टेक्स्ट दिशा',
    'Right to left text direction': 'दाएँ से बाएँ टेक्स्ट दिशा',
    // Dynamic tool hints
    'Click the document to add text · Drag to move · Shift-click to multi-select': 'टेक्स्ट जोड़ने के लिए दस्तावेज़ पर क्लिक करें · मूव करने के लिए खींचें · मल्टी-सेलेक्ट के लिए Shift-क्लिक करें',
    'Click an annotation to select · Drag to move · Shift-click to multi-select': 'चुनने के लिए एनोटेशन पर क्लिक करें · मूव करने के लिए खींचें · मल्टी-सेलेक्ट के लिए Shift-क्लिक करें',
    'Click a word to cover it and type the replacement · Works on PDF text or OCR': 'शब्द ढकने के लिए उस पर क्लिक करें और नया टेक्स्ट टाइप करें · PDF टेक्स्ट या OCR पर काम करता है',
    // View bar + OCR manager
    'Language, pages and zoom': 'भाषा, पेज और ज़ूम',
    'Language for OCR word match & phonetic typing': 'OCR शब्द मिलान और ध्वन्यात्मक टाइपिंग के लिए भाषा',
    'OCR language for word matching': 'शब्द मिलान के लिए OCR भाषा',
    'Manage OCR language packs': 'OCR भाषा पैक प्रबंधित करें',
    'Add or remove OCR language packs': 'OCR भाषा पैक जोड़ें या हटाएँ',
    Packs: 'पैक',
    OCR: 'OCR',
    'OCR language packs': 'OCR भाषा पैक',
    'Close OCR language packs': 'OCR भाषा पैक बंद करें',
    'English and Hindi are bundled with the app. Download any other language pack once and it is cached on this device for offline OCR and searchable PDFs.': 'अंग्रेज़ी और हिंदी ऐप के साथ शामिल हैं। कोई भी अन्य भाषा पैक एक बार डाउनलोड करें और वह ऑफ़लाइन OCR व सर्चेबल PDF के लिए इस डिवाइस पर कैश हो जाएगा।',
    'Search OCR language packs': 'OCR भाषा पैक खोजें',
    'Search languages or codes…': 'भाषाएँ या कोड खोजें…',
    'Add another Tesseract language code': 'अन्य Tesseract भाषा कोड जोड़ें',
    'e.g. nld, jpn, chi_tra': 'जैसे nld, jpn, chi_tra',
    'Custom Tesseract language code': 'कस्टम Tesseract भाषा कोड',
    'Download pack': 'पैक डाउनलोड करें',
    'Bundled · offline': 'शामिल · ऑफ़लाइन',
    'Cached · offline': 'कैश्ड · ऑफ़लाइन',
    'Not downloaded': 'डाउनलोड नहीं हुआ',
    Active: 'सक्रिय',
    Use: 'उपयोग करें',
    Download: 'डाउनलोड',
    Remove: 'हटाएँ',
    'Page navigation': 'पेज नेविगेशन',
    'Previous page': 'पिछला पेज',
    'Next page': 'अगला पेज',
    'Go to page': 'पेज पर जाएँ',
    'Current page': 'वर्तमान पेज',
    'Zoom out': 'ज़ूम आउट',
    'Reset zoom': 'ज़ूम रीसेट करें',
    'Fit width': 'चौड़ाई में फ़िट करें',
    'Zoom in': 'ज़ूम इन',
    Fit: 'फ़िट',
    // Panels + drawer
    Pages: 'पेज',
    'Annotations & objects': 'एनोटेशन और ऑब्जेक्ट',
    'Annotations and objects': 'एनोटेशन और ऑब्जेक्ट',
    'Smart fields': 'स्मार्ट फ़ील्ड',
    Projects: 'प्रोजेक्ट',
    'Batch convert': 'बैच कन्वर्ट',
    'Workspace drawer': 'वर्कस्पेस ड्रॉअर',
    'Workspace panels': 'वर्कस्पेस पैनल',
    'Page thumbnails': 'पेज थंबनेल',
    'Close pages panel': 'पेज पैनल बंद करें',
    'Close objects panel': 'ऑब्जेक्ट पैनल बंद करें',
    'Close projects': 'प्रोजेक्ट बंद करें',
    'Close smart fields': 'स्मार्ट फ़ील्ड बंद करें',
    'Close batch converter': 'बैच कन्वर्टर बंद करें',
    'Close signature pad': 'सिग्नेचर पैड बंद करें',
    'Close presets': 'प्रीसेट बंद करें',
    'Close help': 'मदद बंद करें',
    'Close install guide': 'इंस्टॉल गाइड बंद करें',
    'Move page up': 'पेज ऊपर ले जाएँ',
    'Move page down': 'पेज नीचे ले जाएँ',
    'Rotate page 90°': 'पेज 90° घुमाएँ',
    'Duplicate page': 'पेज डुप्लिकेट करें',
    'Delete page': 'पेज हटाएँ',
    'Extract a page range as PDF': 'पेज रेंज को PDF के रूप में एक्सपोर्ट करें',
    'Export pages': 'पेज एक्सपोर्ट करें',
    'First page to export': 'एक्सपोर्ट का पहला पेज',
    'Last page to export': 'एक्सपोर्ट का अंतिम पेज',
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
    'Use the small buttons under a page to move, rotate, duplicate or delete it.': 'पेज को मूव, घुमाने, डुप्लिकेट या हटाने के लिए उसके नीचे के छोटे बटन उपयोग करें।',
    'Click an item to select and jump to it. Delete removes it from the page.': 'किसी आइटम को चुनने और उस पर जाने के लिए क्लिक करें। Delete उसे पेज से हटा देता है।',
    'No annotations yet. Click the page to add text or pick a shape tool.': 'अभी कोई एनोटेशन नहीं। टेक्स्ट जोड़ने के लिए पेज पर क्लिक करें या आकृति टूल चुनें।',
    // Smart fields
    'Smart document': 'स्मार्ट दस्तावेज़',
    'Detect invoice fields': 'इनवॉइस फ़ील्ड पहचानें',
    'Scans the current document for invoice numbers, dates, totals, tax IDs, emails and phone numbers. Detected values can be inserted as editable, movable annotations.': 'वर्तमान दस्तावेज़ में इनवॉइस नंबर, तारीख़, कुल राशि, टैक्स ID, ईमेल और फ़ोन नंबर खोजता है। मिले मान संपादन योग्य, मूव करने योग्य एनोटेशन के रूप में जोड़े जा सकते हैं।',
    'Scanning document for invoice fields…': 'दस्तावेज़ में इनवॉइस फ़ील्ड खोजे जा रहे हैं…',
    Rescan: 'फिर से स्कैन करें',
    'Insert selected fields': 'चयनित फ़ील्ड जोड़ें',
    // Projects
    'Save & resume': 'सेव करें और जारी रखें',
    'Your current document and annotations autosave on this device as you work. Reopen recent projects below, or move a project between devices with a .bypass file.': 'आपका वर्तमान दस्तावेज़ और एनोटेशन इसी डिवाइस पर अपने-आप सेव होते रहते हैं। नीचे हाल के प्रोजेक्ट फिर से खोलें, या .bypass फ़ाइल से प्रोजेक्ट दूसरे डिवाइस पर ले जाएँ।',
    'Save now': 'अभी सेव करें',
    'Save copy (.bypass)': 'कॉपी सेव करें (.bypass)',
    'Open .bypass file…': '.bypass फ़ाइल खोलें…',
    'Recent on this device': 'इस डिवाइस पर हाल के',
    'No saved projects yet. Upload a document and it will autosave here.': 'अभी कोई सेव प्रोजेक्ट नहीं। दस्तावेज़ अपलोड करें, वह यहाँ अपने-आप सेव होगा।',
    'Local project storage is unavailable in this browser.': 'इस ब्राउज़र में लोकल प्रोजेक्ट स्टोरेज उपलब्ध नहीं है।',
    Open: 'खोलें',
    // Batch
    'Bulk tools': 'बल्क टूल',
    'Batch convert files': 'फ़ाइलें बैच में कन्वर्ट करें',
    'Output format': 'आउटपुट फ़ॉर्मेट',
    'Combine all PDFs into one file': 'सभी PDF को एक फ़ाइल में जोड़ें',
    'Clear list': 'सूची साफ़ करें',
    'Process & download': 'प्रोसेस और डाउनलोड करें',
    'Add files for batch processing': 'बैच प्रोसेसिंग के लिए फ़ाइलें जोड़ें',
    'Drop files here': 'फ़ाइलें यहाँ छोड़ें',
    'choose files': 'फ़ाइलें चुनें',
    'No files selected yet': 'अभी कोई फ़ाइल नहीं चुनी गई',
    // Modals
    'Need help?': 'मदद चाहिए?',
    'Quick guide': 'त्वरित गाइड',
    'How to use Bypass Studio': 'Bypass Studio का उपयोग कैसे करें',
    'Email support': 'ईमेल सहायता',
    'Report a bug / ask on GitHub': 'बग रिपोर्ट करें / GitHub पर पूछें',
    Tools: 'टूल',
    Shortcuts: 'शॉर्टकट',
    'Export & offline': 'एक्सपोर्ट और ऑफ़लाइन',
    'Projects & privacy': 'प्रोजेक्ट और गोपनीयता',
    'Interface language': 'इंटरफ़ेस भाषा',
    Language: 'भाषा',
    'Add to document': 'दस्तावेज़ में जोड़ें',
    Clear: 'साफ़ करें',
    'Upload image': 'इमेज अपलोड करें',
    Ink: 'स्याही',
    Thickness: 'मोटाई',
    Thin: 'पतला',
    Regular: 'सामान्य',
    Marker: 'मार्कर',
    'Signatures': 'हस्ताक्षर',
    'Draw or upload a signature': 'हस्ताक्षर बनाएँ या अपलोड करें',
    'Stamps & form fillers': 'स्टैम्प और फ़ॉर्म भरने वाले',
    'One-tap presets': 'एक-टैप प्रीसेट',
    'Custom stamp label (e.g. DRAFT)': 'कस्टम स्टैम्प लेबल (जैसे DRAFT)',
    'Custom stamp label': 'कस्टम स्टैम्प लेबल',
    'Custom stamp color': 'कस्टम स्टैम्प रंग',
    'Add stamp': 'स्टैम्प जोड़ें',
    'Save selected annotation as preset': 'चयनित एनोटेशन को प्रीसेट के रूप में सेव करें',
    'Install Bypass on your device': 'अपने डिवाइस पर Bypass इंस्टॉल करें',
    'Desktop, web & mobile': 'डेस्कटॉप, वेब और मोबाइल',
    'Install app on this device': 'इस डिवाइस पर ऐप इंस्टॉल करें',
    'Download desktop installers (latest release)': 'डेस्कटॉप इंस्टॉलर डाउनलोड करें (नवीनतम रिलीज़)',
    'Download Android APK (latest release)': 'Android APK डाउनलोड करें (नवीनतम रिलीज़)',
    'All downloads & releases': 'सभी डाउनलोड और रिलीज़',
    'Source & release notes': 'स्रोत और रिलीज़ नोट्स',
  },
  ar: {
    // Landing + navigation
    'Your ideas, in their best form': 'أفكارك، في أفضل صورها',
    'Bypass Document': 'مستند Bypass',
    Studio: 'ستوديو',
    'Bypass Document Studio': 'استوديو مستندات Bypass',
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
    'A calm, private space for your words': 'مساحة هادئة وخاصة لكلماتك',
    // Upload + workspace
    'Upload PDF or Document Image to Begin': 'ارفع ملف PDF أو صورة مستند للبدء',
    'Choose a file': 'اختر ملفاً',
    'Your workspace': 'مساحة العمل',
    'Annotate with clarity.': 'دوّن بوضوح.',
    'Your original stays unchanged. Annotations are clearly marked in every export.': 'يبقى ملفك الأصلي دون تغيير. تظهر التعليقات بوضوح في كل عملية تصدير.',
    'Upload a PDF or image document': 'ارفع ملف PDF أو صورة مستند',
    '(e.g., ID Cards, Forms, Invoices)': '(مثل بطاقات الهوية، النماذج، الفواتير)',
    'PDF, PNG or JPG · Files stay on this device': 'PDF أو PNG أو JPG · الملفات تبقى على هذا الجهاز',
    'Need to merge files first?': 'هل تحتاج إلى دمج الملفات أولاً؟',
    'Combine PDFs & images': 'دمج ملفات PDF والصور',
    Upload: 'رفع',
    'Sign out': 'تسجيل الخروج',
    Export: 'تصدير',
    PDF: 'PDF',
    Images: 'الصور',
    More: 'المزيد',
    Offline: 'دون اتصال',
    'Click to rename document': 'انقر لإعادة تسمية المستند',
    'Document filename': 'اسم ملف المستند',
    'Back to Upload': 'العودة إلى الرفع',
    'Close document and upload another': 'أغلق المستند وارفع آخر',
    'Export PDF, image or print': 'تصدير PDF أو صورة أو طباعة',
    'Export options': 'خيارات التصدير',
    'User avatar': 'صورة المستخدم',
    // Export menu
    'A4 · Portrait': 'A4 · عمودي',
    'A4 · Landscape': 'A4 · أفقي',
    'Letter · Portrait': 'Letter · عمودي',
    'Letter · Landscape': 'Letter · أفقي',
    'Searchable PDF · OCR': 'PDF قابل للبحث · OCR',
    'Adds an invisible text layer · A4 portrait': 'يضيف طبقة نص غير مرئية · A4 عمودي',
    '210 × 297 mm · recommended': '210 × 297 مم · موصى به',
    'Open the system print dialog': 'افتح مربع حوار الطباعة في النظام',
    'Uses device sharing, downloads if unsupported': 'يستخدم مشاركة الجهاز، ويُنزّل الملف إذا لم تكن المشاركة مدعومة',
    'PNG · Current page': 'PNG · الصفحة الحالية',
    'PNG · All pages': 'PNG · كل الصفحات',
    'JPG · Current page': 'JPG · الصفحة الحالية',
    'JPG · All pages': 'JPG · كل الصفحات',
    'ZIP · All pages (JPG)': 'ZIP · كل الصفحات (JPG)',
    Print: 'طباعة',
    'Share PDF': 'مشاركة PDF',
    // Tools + properties
    Select: 'تحديد',
    'Select tool': 'أداة التحديد',
    'Text tool': 'أداة النص',
    'Edit text': 'تحرير النص',
    Signature: 'التوقيع',
    Shapes: 'الأشكال',
    'Shape tools': 'أدوات الأشكال',
    Highlight: 'تمييز',
    Whiteout: 'طمس بالأبيض',
    'Stamps & presets': 'الأختام والإعدادات',
    'Stamps and presets': 'الأختام والإعدادات',
    Duplicate: 'تكرار',
    Delete: 'حذف',
    Copy: 'نسخ',
    Paste: 'لصق',
    Undo: 'تراجع',
    Redo: 'إعادة',
    'Dark theme': 'الوضع الداكن',
    'Light theme': 'الوضع الفاتح',
    Light: 'فاتح',
    Dark: 'داكن',
    'Switch to light theme': 'التبديل إلى الوضع الفاتح',
    'Switch to dark theme': 'التبديل إلى الوضع الداكن',
    'Help & shortcuts': 'المساعدة والاختصارات',
    'Annotation tools': 'أدوات التعليق',
    'Drawing tools': 'أدوات الرسم',
    'Selection actions': 'إجراءات التحديد',
    'Selection properties': 'خصائص التحديد',
    'Text style': 'نمط النص',
    'Shape style': 'نمط الشكل',
    'Shape color': 'لون الشكل',
    'Stroke width': 'سماكة الخط',
    'Font family': 'نوع الخط',
    'Font size': 'حجم الخط',
    'Text color': 'لون النص',
    'Text background': 'خلفية النص',
    'Text border': 'إطار النص',
    'Border color': 'لون الإطار',
    Bold: 'عريض',
    'Left to right': 'من اليسار إلى اليمين',
    'Right to left': 'من اليمين إلى اليسار',
    Rectangle: 'مستطيل',
    'Circle / ellipse': 'دائرة / بيضاوي',
    Arrow: 'سهم',
    'Check mark': 'علامة صح',
    'Duplicate selected': 'تكرار المحدد',
    'Delete selected object': 'حذف الكائن المحدد',
    'Copy selected': 'نسخ المحدد',
    'Paste objects': 'لصق الكائنات',
    'Highlighter tool': 'أداة التمييز',
    'Whiteout tool': 'أداة الطمس الأبيض',
    'Redaction tool': 'أداة الحجب',
    'Rectangle tool': 'أداة المستطيل',
    'Circle tool': 'أداة الدائرة',
    'Arrow tool': 'أداة السهم',
    'Check mark tool': 'أداة علامة الصح',
    'Toggle bold for selected annotation': 'تبديل الخط العريض للتعليق المحدد',
    'Toggle border for selected text': 'تبديل الإطار للنص المحدد',
    'Choose annotation text color': 'اختر لون نص التعليق',
    'Choose annotation background color': 'اختر لون خلفية التعليق',
    'Choose text border color': 'اختر لون إطار النص',
    'Choose shape color': 'اختر لون الشكل',
    'Left to right text direction': 'اتجاه النص من اليسار إلى اليمين',
    'Right to left text direction': 'اتجاه النص من اليمين إلى اليسار',
    // Dynamic tool hints
    'Click the document to add text · Drag to move · Shift-click to multi-select': 'انقر على المستند لإضافة نص · اسحب للتحريك · Shift-انقر لتحديد عناصر متعددة',
    'Click an annotation to select · Drag to move · Shift-click to multi-select': 'انقر على تعليق لتحديده · اسحب للتحريك · Shift-انقر لتحديد عناصر متعددة',
    'Click a word to cover it and type the replacement · Works on PDF text or OCR': 'انقر على كلمة لتغطيتها واكتب البديل · يعمل على نص PDF أو OCR',
    // View bar + OCR manager
    'Language, pages and zoom': 'اللغة والصفحات والتكبير',
    'Language for OCR word match & phonetic typing': 'لغة مطابقة كلمات OCR والكتابة الصوتية',
    'OCR language for word matching': 'لغة OCR لمطابقة الكلمات',
    'Manage OCR language packs': 'إدارة حزم لغات OCR',
    'Add or remove OCR language packs': 'إضافة أو إزالة حزم لغات OCR',
    Packs: 'الحزم',
    OCR: 'OCR',
    'OCR language packs': 'حزم لغات OCR',
    'Close OCR language packs': 'إغلاق حزم لغات OCR',
    'English and Hindi are bundled with the app. Download any other language pack once and it is cached on this device for offline OCR and searchable PDFs.': 'الإنجليزية والهندية مضمّنتان مع التطبيق. نزّل أي حزمة لغة أخرى مرة واحدة وستُحفظ على هذا الجهاز لتعمل دون اتصال في OCR وملفات PDF القابلة للبحث.',
    'Search OCR language packs': 'البحث في حزم لغات OCR',
    'Search languages or codes…': 'ابحث عن اللغات أو الرموز…',
    'Add another Tesseract language code': 'أضف رمز لغة Tesseract آخر',
    'e.g. nld, jpn, chi_tra': 'مثال: nld أو jpn أو chi_tra',
    'Custom Tesseract language code': 'رمز لغة Tesseract مخصص',
    'Download pack': 'تنزيل الحزمة',
    'Bundled · offline': 'مضمّنة · دون اتصال',
    'Cached · offline': 'محفوظة · دون اتصال',
    'Not downloaded': 'غير منزّلة',
    Active: 'نشطة',
    Use: 'استخدام',
    Download: 'تنزيل',
    Remove: 'إزالة',
    'Page navigation': 'التنقل بين الصفحات',
    'Previous page': 'الصفحة السابقة',
    'Next page': 'الصفحة التالية',
    'Go to page': 'الانتقال إلى الصفحة',
    'Current page': 'الصفحة الحالية',
    'Zoom out': 'تصغير',
    'Reset zoom': 'إعادة ضبط التكبير',
    'Fit width': 'ملاءمة العرض',
    'Zoom in': 'تكبير',
    Fit: 'ملاءمة',
    // Panels + drawer
    Pages: 'الصفحات',
    'Annotations & objects': 'التعليقات والكائنات',
    'Annotations and objects': 'التعليقات والكائنات',
    'Smart fields': 'الحقول الذكية',
    Projects: 'المشاريع',
    'Batch convert': 'تحويل بالجملة',
    'Workspace drawer': 'درج مساحة العمل',
    'Workspace panels': 'لوحات مساحة العمل',
    'Page thumbnails': 'صور الصفحات المصغرة',
    'Close pages panel': 'إغلاق لوحة الصفحات',
    'Close objects panel': 'إغلاق لوحة الكائنات',
    'Close projects': 'إغلاق المشاريع',
    'Close smart fields': 'إغلاق الحقول الذكية',
    'Close batch converter': 'إغلاق محول الدفعات',
    'Close signature pad': 'إغلاق لوحة التوقيع',
    'Close presets': 'إغلاق الإعدادات المسبقة',
    'Close help': 'إغلاق المساعدة',
    'Close install guide': 'إغلاق دليل التثبيت',
    'Move page up': 'نقل الصفحة لأعلى',
    'Move page down': 'نقل الصفحة لأسفل',
    'Rotate page 90°': 'تدوير الصفحة 90°',
    'Duplicate page': 'تكرار الصفحة',
    'Delete page': 'حذف الصفحة',
    'Extract a page range as PDF': 'تصدير نطاق صفحات بصيغة PDF',
    'Export pages': 'تصدير الصفحات',
    'First page to export': 'أول صفحة للتصدير',
    'Last page to export': 'آخر صفحة للتصدير',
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
    'Use the small buttons under a page to move, rotate, duplicate or delete it.': 'استخدم الأزرار الصغيرة أسفل الصفحة لنقلها أو تدويرها أو تكرارها أو حذفها.',
    'Click an item to select and jump to it. Delete removes it from the page.': 'انقر على عنصر لتحديده والانتقال إليه. يحذفه زر Delete من الصفحة.',
    'No annotations yet. Click the page to add text or pick a shape tool.': 'لا توجد تعليقات بعد. انقر على الصفحة لإضافة نص أو اختر أداة شكل.',
    // Smart fields
    'Smart document': 'مستند ذكي',
    'Detect invoice fields': 'اكتشاف حقول الفاتورة',
    'Scans the current document for invoice numbers, dates, totals, tax IDs, emails and phone numbers. Detected values can be inserted as editable, movable annotations.': 'يفحص المستند الحالي بحثاً عن أرقام الفواتير والتواريخ والإجماليات والرموز الضريبية والبريد الإلكتروني وأرقام الهاتف. يمكن إدراج القيم المكتشفة كتعليقات قابلة للتحرير والتحريك.',
    'Scanning document for invoice fields…': 'جارٍ فحص المستند بحثاً عن حقول الفاتورة…',
    Rescan: 'إعادة الفحص',
    'Insert selected fields': 'إدراج الحقول المحددة',
    // Projects
    'Save & resume': 'الحفظ والمتابعة',
    'Your current document and annotations autosave on this device as you work. Reopen recent projects below, or move a project between devices with a .bypass file.': 'يُحفظ مستندك وتعليقاتك تلقائياً على هذا الجهاز أثناء العمل. أعد فتح المشاريع الأخيرة أدناه، أو انقل المشروع بين الأجهزة عبر ملف ‎.bypass.',
    'Save now': 'حفظ الآن',
    'Save copy (.bypass)': 'حفظ نسخة (.bypass)',
    'Open .bypass file…': 'فتح ملف ‎.bypass…',
    'Recent on this device': 'الأحدث على هذا الجهاز',
    'No saved projects yet. Upload a document and it will autosave here.': 'لا توجد مشاريع محفوظة بعد. ارفع مستنداً وسيُحفظ تلقائياً هنا.',
    'Local project storage is unavailable in this browser.': 'مساحة تخزين المشاريع المحلية غير متاحة في هذا المتصفح.',
    Open: 'فتح',
    // Batch
    'Bulk tools': 'أدوات جماعية',
    'Batch convert files': 'تحويل الملفات بالجملة',
    'Output format': 'صيغة الإخراج',
    'Combine all PDFs into one file': 'دمج كل ملفات PDF في ملف واحد',
    'Clear list': 'مسح القائمة',
    'Process & download': 'معالجة وتنزيل',
    'Add files for batch processing': 'أضف ملفات للمعالجة بالجملة',
    'Drop files here': 'أفلت الملفات هنا',
    'choose files': 'اختر الملفات',
    'No files selected yet': 'لم يتم اختيار ملفات بعد',
    // Modals
    'Need help?': 'هل تحتاج مساعدة؟',
    'Quick guide': 'دليل سريع',
    'How to use Bypass Studio': 'كيفية استخدام Bypass Studio',
    'Email support': 'الدعم عبر البريد',
    'Report a bug / ask on GitHub': 'الإبلاغ عن خطأ / السؤال على GitHub',
    Tools: 'الأدوات',
    Shortcuts: 'الاختصارات',
    'Export & offline': 'التصدير والعمل دون اتصال',
    'Projects & privacy': 'المشاريع والخصوصية',
    'Interface language': 'لغة الواجهة',
    Language: 'اللغة',
    'Add to document': 'إضافة إلى المستند',
    Clear: 'مسح',
    'Upload image': 'رفع صورة',
    Ink: 'الحبر',
    Thickness: 'السماكة',
    Thin: 'رفيع',
    Regular: 'عادي',
    Marker: 'قلم تحديد',
    Signatures: 'التوقيعات',
    'Draw or upload a signature': 'ارسم توقيعاً أو ارفعه',
    'Stamps & form fillers': 'الأختام وتعبئة النماذج',
    'One-tap presets': 'إعدادات بنقرة واحدة',
    'Custom stamp label (e.g. DRAFT)': 'نص ختم مخصص (مثل DRAFT)',
    'Custom stamp label': 'نص الختم المخصص',
    'Custom stamp color': 'لون الختم المخصص',
    'Add stamp': 'إضافة ختم',
    'Save selected annotation as preset': 'حفظ التعليق المحدد كإعداد مسبق',
    'Install Bypass on your device': 'ثبّت Bypass على جهازك',
    'Desktop, web & mobile': 'سطح المكتب والويب والجوال',
    'Install app on this device': 'ثبّت التطبيق على هذا الجهاز',
    'Download desktop installers (latest release)': 'تنزيل مثبّتات سطح المكتب (أحدث إصدار)',
    'Download Android APK (latest release)': 'تنزيل Android APK (أحدث إصدار)',
    'All downloads & releases': 'كل التنزيلات والإصدارات',
    'Source & release notes': 'المصدر وملاحظات الإصدار',
  },
};

// Additional dynamic toasts, banners, errors and action labels added after
// the original interface catalog (kept separate to make updates easy to audit).
Object.assign(DICT.hi, {
  'Batch is limited to 30 files at a time.': 'बैच में एक बार में अधिकतम 30 फ़ाइलें हो सकती हैं।',
  'Batch complete — check your downloads.': 'बैच पूरा — अपने डाउनलोड देखें।',
  'Batch processing failed.': 'बैच प्रोसेसिंग विफल रही।',
  'No embedded text in this PDF — switched to OCR': 'इस PDF में एम्बेडेड टेक्स्ट नहीं है — OCR पर स्विच किया गया',
  'Click a word to match its size and position. Smart fields can scan pages for invoice data.':
    'आकार और स्थिति मिलाने के लिए शब्द पर क्लिक करें। स्मार्ट फ़ील्ड पेजों में इनवॉइस डेटा खोज सकती हैं।',
  'Check your connection or pick English/Hindi, which are bundled for offline use.':
    'अपना कनेक्शन जाँचें या अंग्रेज़ी/हिंदी चुनें, जो ऑफ़लाइन उपयोग के लिए शामिल हैं।',
  'Stored on this device and ready offline.': 'इस डिवाइस पर संग्रहीत और ऑफ़लाइन तैयार।',
  'Saved on this device — works offline from now on.': 'इस डिवाइस पर सेव — अब से ऑफ़लाइन काम करता है।',
  'One-time download · cached for offline use once it finishes.':
    'एक बार का डाउनलोड · पूरा होने पर ऑफ़लाइन उपयोग के लिए कैश हो जाएगा।',
  'Use English': 'अंग्रेज़ी उपयोग करें',
  'Open Smart fields': 'स्मार्ट फ़ील्ड खोलें',
  'View objects': 'ऑब्जेक्ट देखें',
  'Try again': 'फिर से कोशिश करें',
  'Done': 'हो गया',
  'Got it': 'समझ गया',
  'Export another': 'और एक्सपोर्ट करें',
  'Review': 'समीक्षा करें',
  'Dismiss notification': 'सूचना बंद करें',
  'Notifications': 'सूचनाएँ',
  'Working': 'काम जारी है',
  'Shared.': 'शेयर किया गया।',
  'Printing could not start or was canceled.': 'प्रिंटिंग शुरू नहीं हो सकी या रद्द हो गई।',
  'Printing is not available in this browser.': 'इस ब्राउज़र में प्रिंटिंग उपलब्ध नहीं है।',
  'Printing could not start in this browser.': 'इस ब्राउज़र में प्रिंटिंग शुरू नहीं हो सकी।',
  'Print dialog requested.': 'प्रिंट डायलॉग मांगा गया।',
  'Saved searchable PDF': 'सर्च करने योग्य PDF सेव किया गया',
  'Preparing page range': 'पेज रेंज तैयार हो रही है',
  'The selected pages could not be exported. Please try again.':
    'चयनित पेज एक्सपोर्ट नहीं हो सके। कृपया फिर से कोशिश करें।',
  'Export could not be completed': 'एक्सपोर्ट पूरा नहीं हो सका',
  'Preparing your file on this device…': 'इस डिवाइस पर आपकी फ़ाइल तैयार हो रही है…',
  'Current page exported at high resolution.': 'वर्तमान पेज उच्च रिज़ॉल्यूशन में एक्सपोर्ट किया गया।',
  'All pages exported at high resolution.': 'सभी पेज उच्च रिज़ॉल्यूशन में एक्सपोर्ट किए गए।',
  'Your document is still here. Try again — large documents may need a moment.':
    'आपका दस्तावेज़ अभी भी यहाँ है। फिर से कोशिश करें — बड़े दस्तावेज़ों में थोड़ा समय लग सकता है।',
  'Could not restore that step.': 'उस चरण को बहाल नहीं किया जा सका।',
  'Nothing to undo.': 'पूर्ववत करने के लिए कुछ नहीं।',
  'Undone.': 'पूर्ववत किया गया।',
  'Nothing to redo.': 'फिर से करने के लिए कुछ नहीं।',
  'Redone.': 'फिर से किया गया।',
  'Bypass is being installed as an app.': 'Bypass ऐप के रूप में इंस्टॉल हो रहा है।',
  'Install dismissed — you can install anytime from the browser menu.':
    'इंस्टॉल रद्द किया गया — आप ब्राउज़र मेनू से कभी भी इंस्टॉल कर सकते हैं।',
  'The install prompt could not open. Use your browser menu to install the app.':
    'इंस्टॉल प्रॉम्प्ट नहीं खुल सका। ऐप इंस्टॉल करने के लिए ब्राउज़र मेनू उपयोग करें।',
  'Bypass is installed. Launch it from your Start menu, Dock or home screen.':
    'Bypass इंस्टॉल हो गया है। इसे Start मेनू, Dock या होम स्क्रीन से खोलें।',
  'Select an annotation or shape to copy.': 'कॉपी करने के लिए एनोटेशन या आकृति चुनें।',
  'Nothing copied yet.': 'अभी तक कुछ कॉपी नहीं हुआ।',
  'Select an annotation or shape to duplicate.': 'डुप्लिकेट करने के लिए एनोटेशन या आकृति चुनें।',
  'Could not remove that OCR pack.': 'वह OCR पैक हटाया नहीं जा सका।',
  'Use a Tesseract language code like nld, jpn or chi_sim.':
    'nld, jpn या chi_sim जैसा Tesseract भाषा कोड उपयोग करें।',
  'Could not download that OCR language pack.': 'वह OCR भाषा पैक डाउनलोड नहीं हो सका।',
  'Page rotated 90°': 'पेज 90° घुमाया गया',
  'A document needs at least one page.': 'दस्तावेज़ में कम से कम एक पेज ज़रूरी है।',
  'That file could not be merged.': 'वह फ़ाइल विलय नहीं हो सकी।',
  'Open a document first to add a preset.': 'प्रीसेट जोड़ने के लिए पहले दस्तावेज़ खोलें।',
  'Type a stamp label first.': 'पहले स्टैम्प लेबल टाइप करें।',
  'The selected text annotation is empty.': 'चयनित टेक्स्ट एनोटेशन खाली है।',
  'Select a text annotation or stamp first, then save it as a preset.':
    'पहले टेक्स्ट एनोटेशन या स्टैम्प चुनें, फिर उसे प्रीसेट के रूप में सेव करें।',
  'Files over 60 MB are not autosaved locally. Use Save copy (.bypass).':
    '60 MB से बड़ी फ़ाइलें स्थानीय रूप से ऑटोसेव नहीं होतीं। Save copy (.bypass) उपयोग करें।',
  'Project saved on this device.': 'प्रोजेक्ट इस डिवाइस पर सेव हो गया।',
  'Could not save the project on this device.': 'इस डिवाइस पर प्रोजेक्ट सेव नहीं हो सका।',
  'This saved project has no source document stored.': 'इस सेव प्रोजेक्ट में कोई स्रोत दस्तावेज़ संग्रहीत नहीं है।',
  'That project could not be opened.': 'वह प्रोजेक्ट नहीं खुल सका।',
  'Saved project deleted.': 'सेव प्रोजेक्ट हटा दिया गया।',
  'Could not delete that project.': 'वह प्रोजेक्ट हटाया नहीं जा सका।',
  'Open a document first to save a project file.': 'प्रोजेक्ट फ़ाइल सेव करने के लिए पहले दस्तावेज़ खोलें।',
  'Project file (.bypass) downloaded.': 'प्रोजेक्ट फ़ाइल (.bypass) डाउनलोड हो गई।',
  'Could not package the project file.': 'प्रोजेक्ट फ़ाइल पैकेज नहीं हो सकी।',
  'Project file opened.': 'प्रोजेक्ट फ़ाइल खुल गई।',
  'That project file could not be opened.': 'वह प्रोजेक्ट फ़ाइल नहीं खुल सकी।',
  'Signature image added — drag to move, corner to resize.':
    'सिग्नेचर इमेज जोड़ी गई — मूव करने के लिए खींचें, आकार के लिए कोना।',
  'Open a document before adding a signature.': 'हस्ताक्षर जोड़ने से पहले दस्तावेज़ खोलें।',
  'Draw a signature or upload an image first.': 'पहले हस्ताक्षर बनाएँ या इमेज अपलोड करें।',
  'Signature added — drag to move, corner to resize.':
    'हस्ताक्षर जोड़ा गया — मूव करने के लिए खींचें, आकार के लिए कोना।',
  'Choose a PNG or JPG signature image.': 'PNG या JPG हस्ताक्षर इमेज चुनें।',
  'Signature image ready — click Add to document.':
    'हस्ताक्षर इमेज तैयार — दस्तावेज़ में जोड़ने के लिए Add to document पर क्लिक करें।',
  'That image could not be read.': 'वह इमेज पढ़ी नहीं जा सकी।',
  'Review the matches or insert them all as editable annotations.':
    'मिलान की समीक्षा करें या सभी को संपादन योग्य एनोटेशन के रूप में जोड़ें।',
  'Select at least one field to insert.': 'जोड़ने के लिए कम से कम एक फ़ील्ड चुनें।',
  'Could not insert fields — open a document first.': 'फ़ील्ड जोड़े नहीं जा सके — पहले दस्तावेज़ खोलें।',
  'No fields detected to insert.': 'जोड़ने के लिए कोई फ़ील्ड नहीं मिली।',
  'Drag to reposition or press V to select and style them.':
    'स्थान बदलने के लिए खींचें या चुनने व स्टाइल करने के लिए V दबाएँ।',
  'Upload a document first to detect smart fields.': 'स्मार्ट फ़ील्ड पहचानने के लिए पहले दस्तावेज़ अपलोड करें।',
  'Offline mode — editing and bundled OCR still work.':
    'ऑफ़लाइन मोड — संपादन और शामिल OCR अभी भी काम करते हैं।',
  'English and Hindi OCR are on this device. Other OCR languages need a one-time download when you reconnect.':
    'अंग्रेज़ी और हिंदी OCR इस डिवाइस पर हैं। अन्य OCR भाषाओं के लिए फिर से कनेक्ट होने पर एक बार डाउनलोड ज़रूरी है।',
  'Back online': 'फिर से ऑनलाइन',
  'Your work is safe on this device. OCR language packs can download again.':
    'आपका काम इस डिवाइस पर सुरक्षित है। OCR भाषा पैक फिर से डाउनलोड हो सकते हैं।',
});

Object.assign(DICT.ar, {
  'Batch is limited to 30 files at a time.': 'تقتصر الدفعة على 30 ملفاً في المرة الواحدة.',
  'Batch complete — check your downloads.': 'اكتملت الدفعة — تحقق من تنزيلاتك.',
  'Batch processing failed.': 'فشلت معالجة الدفعة.',
  'No embedded text in this PDF — switched to OCR': 'لا يوجد نص مضمّن في ملف PDF هذا — تم التبديل إلى OCR',
  'Click a word to match its size and position. Smart fields can scan pages for invoice data.':
    'انقر على كلمة لمطابقة حجمها وموضعها. يمكن للحقول الذكية فحص الصفحات بحثاً عن بيانات الفاتورة.',
  'Check your connection or pick English/Hindi, which are bundled for offline use.':
    'تحقق من اتصالك أو اختر الإنجليزية/الهندية المضمّنتين للاستخدام دون اتصال.',
  'Stored on this device and ready offline.': 'محفوظة على هذا الجهاز وجاهزة دون اتصال.',
  'Saved on this device — works offline from now on.': 'محفوظة على هذا الجهاز — تعمل دون اتصال من الآن فصاعداً.',
  'One-time download · cached for offline use once it finishes.':
    'تنزيل لمرة واحدة · تُحفظ للاستخدام دون اتصال عند اكتماله.',
  'Use English': 'استخدم الإنجليزية',
  'Open Smart fields': 'فتح الحقول الذكية',
  'View objects': 'عرض الكائنات',
  'Try again': 'حاول مرة أخرى',
  'Done': 'تم',
  'Got it': 'فهمت',
  'Export another': 'تصدير ملف آخر',
  'Review': 'مراجعة',
  'Dismiss notification': 'إغلاق الإشعار',
  'Notifications': 'الإشعارات',
  'Working': 'جارٍ العمل',
  'Shared.': 'تمت المشاركة.',
  'Printing could not start or was canceled.': 'تعذّر بدء الطباعة أو تم إلغاؤها.',
  'Printing is not available in this browser.': 'الطباعة غير متاحة في هذا المتصفح.',
  'Printing could not start in this browser.': 'تعذّر بدء الطباعة في هذا المتصفح.',
  'Print dialog requested.': 'تم طلب مربع حوار الطباعة.',
  'Saved searchable PDF': 'تم حفظ ملف PDF قابل للبحث',
  'Preparing page range': 'جارٍ تحضير نطاق الصفحات',
  'The selected pages could not be exported. Please try again.': 'تعذّر تصدير الصفحات المحددة. يُرجى المحاولة مرة أخرى.',
  'Export could not be completed': 'تعذّر إكمال التصدير',
  'Preparing your file on this device…': 'جارٍ تحضير ملفك على هذا الجهاز…',
  'Current page exported at high resolution.': 'تم تصدير الصفحة الحالية بدقة عالية.',
  'All pages exported at high resolution.': 'تم تصدير كل الصفحات بدقة عالية.',
  'Your document is still here. Try again — large documents may need a moment.':
    'مستندك ما زال هنا. حاول مرة أخرى — قد تحتاج المستندات الكبيرة إلى بعض الوقت.',
  'Could not restore that step.': 'تعذّر استعادة تلك الخطوة.',
  'Nothing to undo.': 'لا يوجد شيء للتراجع عنه.',
  'Undone.': 'تم التراجع.',
  'Nothing to redo.': 'لا يوجد شيء لإعادته.',
  'Redone.': 'تمت الإعادة.',
  'Bypass is being installed as an app.': 'جارٍ تثبيت Bypass كتطبيق.',
  'Install dismissed — you can install anytime from the browser menu.':
    'تم تجاهل التثبيت — يمكنك التثبيت في أي وقت من قائمة المتصفح.',
  'The install prompt could not open. Use your browser menu to install the app.':
    'تعذّر فتح نافذة التثبيت. استخدم قائمة المتصفح لتثبيت التطبيق.',
  'Bypass is installed. Launch it from your Start menu, Dock or home screen.':
    'تم تثبيت Bypass. افتحه من قائمة Start أو Dock أو الشاشة الرئيسية.',
  'Select an annotation or shape to copy.': 'حدّد تعليقاً أو شكلاً لنسخه.',
  'Nothing copied yet.': 'لم يتم نسخ أي شيء بعد.',
  'Select an annotation or shape to duplicate.': 'حدّد تعليقاً أو شكلاً لتكراره.',
  'Could not remove that OCR pack.': 'تعذّرت إزالة حزمة OCR تلك.',
  'Use a Tesseract language code like nld, jpn or chi_sim.':
    'استخدم رمز لغة Tesseract مثل nld أو jpn أو chi_sim.',
  'Could not download that OCR language pack.': 'تعذّر تنزيل حزمة لغة OCR تلك.',
  'Page rotated 90°': 'تم تدوير الصفحة 90°',
  'A document needs at least one page.': 'يحتاج المستند إلى صفحة واحدة على الأقل.',
  'That file could not be merged.': 'تعذّر دمج ذلك الملف.',
  'Open a document first to add a preset.': 'افتح مستنداً أولاً لإضافة إعداد مسبق.',
  'Type a stamp label first.': 'اكتب نص الختم أولاً.',
  'The selected text annotation is empty.': 'تعليق النص المحدد فارغ.',
  'Select a text annotation or stamp first, then save it as a preset.':
    'حدّد تعليق نص أو ختماً أولاً، ثم احفظه كإعداد مسبق.',
  'Files over 60 MB are not autosaved locally. Use Save copy (.bypass).':
    'الملفات التي تتجاوز 60 ميغابايت لا تُحفظ تلقائياً محلياً. استخدم Save copy (.bypass).',
  'Project saved on this device.': 'تم حفظ المشروع على هذا الجهاز.',
  'Could not save the project on this device.': 'تعذّر حفظ المشروع على هذا الجهاز.',
  'This saved project has no source document stored.': 'لا يحتوي هذا المشروع المحفوظ على مستند مصدر.',
  'That project could not be opened.': 'تعذّر فتح ذلك المشروع.',
  'Saved project deleted.': 'تم حذف المشروع المحفوظ.',
  'Could not delete that project.': 'تعذّر حذف ذلك المشروع.',
  'Open a document first to save a project file.': 'افتح مستنداً أولاً لحفظ ملف مشروع.',
  'Project file (.bypass) downloaded.': 'تم تنزيل ملف المشروع (.bypass).',
  'Could not package the project file.': 'تعذّر تجهيز ملف المشروع.',
  'Project file opened.': 'تم فتح ملف المشروع.',
  'That project file could not be opened.': 'تعذّر فتح ملف المشروع ذلك.',
  'Signature image added — drag to move, corner to resize.':
    'تمت إضافة صورة التوقيع — اسحب للتحريك، والزاوية لتغيير الحجم.',
  'Open a document before adding a signature.': 'افتح مستنداً قبل إضافة توقيع.',
  'Draw a signature or upload an image first.': 'ارسم توقيعاً أو ارفع صورة أولاً.',
  'Signature added — drag to move, corner to resize.':
    'تمت إضافة التوقيع — اسحب للتحريك، والزاوية لتغيير الحجم.',
  'Choose a PNG or JPG signature image.': 'اختر صورة توقيع PNG أو JPG.',
  'Signature image ready — click Add to document.': 'صورة التوقيع جاهزة — انقر على Add to document.',
  'That image could not be read.': 'تعذّرت قراءة تلك الصورة.',
  'Review the matches or insert them all as editable annotations.':
    'راجع المطابقات أو أدرجها كلها كتعليقات قابلة للتحرير.',
  'Select at least one field to insert.': 'حدّد حقلاً واحداً على الأقل للإدراج.',
  'Could not insert fields — open a document first.': 'تعذّر إدراج الحقول — افتح مستنداً أولاً.',
  'No fields detected to insert.': 'لم يتم اكتشاف حقول لإدراجها.',
  'Drag to reposition or press V to select and style them.':
    'اسحب لتغيير الموضع أو اضغط V لتحديدها وتنسيقها.',
  'Upload a document first to detect smart fields.': 'ارفع مستنداً أولاً لاكتشاف الحقول الذكية.',
  'Offline mode — editing and bundled OCR still work.': 'وضع عدم الاتصال — التحرير وOCR المضمّن ما زالا يعملان.',
  'English and Hindi OCR are on this device. Other OCR languages need a one-time download when you reconnect.':
    'OCR الإنجليزية والهندية على هذا الجهاز. تحتاج لغات OCR الأخرى إلى تنزيل لمرة واحدة عند إعادة الاتصال.',
  'Back online': 'عاد الاتصال',
  'Your work is safe on this device. OCR language packs can download again.':
    'عملك آمن على هذا الجهاز. يمكن تنزيل حزم لغات OCR مرة أخرى.',
});

// Second expansion: landing/editor chrome, OCR pack manager, projects list,
// object/annotation tooltips and language names (hi).
Object.assign(DICT.hi, {
  'Bypass — Document Studio': 'Bypass — दस्तावेज़ स्टूडियो',
  'Bypass home': 'Bypass होम',
  'Upload a PDF or image, annotate with text, shapes, signatures and redactions, detect invoice fields, and export clean PDFs or images — all in your browser.':
    'PDF या इमेज अपलोड करें, टेक्स्ट, आकृतियाँ, हस्ताक्षर और रिडैक्शन जोड़ें, इनवॉइस फ़ील्ड पहचानें और साफ़ PDF या इमेज एक्सपोर्ट करें — सब कुछ आपके ब्राउज़र में।',
  Features: 'सुविधाएँ',
  'PDF & image upload': 'PDF और इमेज अपलोड',
  'Smart annotations & shapes': 'स्मार्ट एनोटेशन और आकृतियाँ',
  'Works offline': 'ऑफ़लाइन काम करता है',
  'Quick tools': 'त्वरित टूल',
  'Sign in with Google': 'Google से साइन इन करें',
  'Demo mode opens the full editor locally without an account. If Google shows':
    'डेमो मोड बिना खाते के पूरा एडिटर स्थानीय रूप से खोलता है। अगर Google दिखाता है',
  "“Google hasn't verified this app”": '“Google ने इस ऐप को सत्यापित नहीं किया है”',
  ', choose': ', तो चुनें',
  'Advanced → Continue': 'उन्नत → जारी रखें',
  'or use demo mode.': 'या डेमो मोड उपयोग करें।',
  'By continuing with Google or demo mode, you agree to our':
    'Google या डेमो मोड से जारी रखकर आप हमारी',
  and: 'और',
  'Install Bypass as an app on this device': 'इस डिवाइस पर Bypass को ऐप के रूप में इंस्टॉल करें',
  'Interface language': 'इंटरफ़ेस भाषा',

  'Exit demo': 'डेमो से बाहर निकलें',
  'Bypass document studio': 'Bypass दस्तावेज़ स्टूडियो',
  'Document filename': 'दस्तावेज़ फ़ाइल नाम',
  'Click to rename document': 'दस्तावेज़ का नाम बदलने के लिए क्लिक करें',
  History: 'इतिहास',
  'Toggle dark mode': 'डार्क मोड टॉगल करें',
  'Help and shortcuts': 'मदद और शॉर्टकट',
  Objects: 'ऑब्जेक्ट',
  'Edit text tool': 'टेक्स्ट संपादन टूल',
  'Uploaded document annotation canvas': 'अपलोड किए गए दस्तावेज़ का एनोटेशन कैनवास',
  'Document annotation': 'दस्तावेज़ एनोटेशन',
  'OCR language for word matching': 'शब्द मिलान के लिए OCR भाषा',
  'Document zoom controls': 'दस्तावेज़ ज़ूम नियंत्रण',
  'Click the document to add text · Drag ⋮⋮ to move · Shift-click to multi-select':
    'टेक्स्ट जोड़ने के लिए दस्तावेज़ पर क्लिक करें · मूव करने के लिए ⋮⋮ खींचें · मल्टी-सेलेक्ट के लिए Shift-क्लिक करें',
  'Zoom with controls, pinch, or Ctrl + scroll · Export as A4/Letter PDF, PNG or JPG · Everything runs on this device':
    'कंट्रोल, पिंच या Ctrl + स्क्रॉल से ज़ूम करें · A4/Letter PDF, PNG या JPG के रूप में एक्सपोर्ट करें · सब कुछ इसी डिवाइस पर चलता है',
  'Export extras': 'एक्सपोर्ट अतिरिक्त विकल्प',
  'Annotation font': 'एनोटेशन फ़ॉन्ट',
  'Annotation font size': 'एनोटेशन फ़ॉन्ट आकार',
  Text: 'टेक्स्ट',
  'Selected object actions': 'चयनित ऑब्जेक्ट क्रियाएँ',
  'Delete selected': 'चयनित हटाएँ',
  'Duplicate selected': 'चयनित डुप्लिकेट करें',
  Duplicate: 'डुप्लिकेट',
  Delete: 'हटाएँ',
  Open: 'खोलें',
  'Your current document and annotations autosave on this device as you work. Reopen recent projects below, or move a project between devices with a':
    'काम करते समय आपका वर्तमान दस्तावेज़ और एनोटेशन इसी डिवाइस पर ऑटोसेव होते हैं। नीचे हाल के प्रोजेक्ट फिर से खोलें, या प्रोजेक्ट को दूसरे डिवाइस पर ले जाने के लिए',
  'file.': 'फ़ाइल का उपयोग करें।',
  'Add up to 30 PDFs or images and convert them all to PDF or images. Batch runs on the original files and downloads results automatically.':
    'एक बार में 30 PDF या इमेज तक जोड़ें और सभी को PDF या इमेज में बदलें। बैच मूल फ़ाइलों पर चलता है और परिणाम अपने आप डाउनलोड होते हैं।',
  'Pick PDFs or images, choose an output format, then process.':
    'PDF या इमेज चुनें, आउटपुट फ़ॉर्मेट चुनें, फिर प्रोसेस करें।',
  'PDF, PNG or JPG': 'PDF, PNG या JPG',
  'PDF · A4 portrait': 'PDF · A4 पोर्ट्रेट',
  'PDF · A4 landscape': 'PDF · A4 लैंडस्केप',
  'PDF · Letter portrait': 'PDF · Letter पोर्ट्रेट',
  'PDF · Letter landscape': 'PDF · Letter लैंडस्केप',
  'PNG images': 'PNG इमेज',
  'JPG images': 'JPG इमेज',
  'Checking offline storage…': 'ऑफ़लाइन स्टोरेज जाँचा जा रहा है…',
  'Search OCR language packs': 'OCR भाषा पैक खोजें',
  'Available OCR language packs': 'उपलब्ध OCR भाषा पैक',
  'Close OCR language packs': 'OCR भाषा पैक बंद करें',
  'Custom Tesseract language code': 'कस्टम Tesseract भाषा कोड',
  'Codes come from the Tesseract': 'कोड Tesseract',
  'collection. Downloaded packs work offline with OCR and searchable PDF exports.':
    'संग्रह से आते हैं। डाउनलोड किए गए पैक OCR और सर्च करने योग्य PDF एक्सपोर्ट के साथ ऑफ़लाइन काम करते हैं।',
  'No language packs match that search. You can still add a Tesseract code above.':
    'खोज से कोई भाषा पैक मेल नहीं खाता। आप ऊपर एक Tesseract कोड फिर भी जोड़ सकते हैं।',
  'Offline storage status is unavailable.': 'ऑफ़लाइन स्टोरेज की स्थिति उपलब्ध नहीं है।',
  'Bundled · offline': 'शामिल · ऑफ़लाइन',
  'Cached · offline': 'कैश में · ऑफ़लाइन',
  'Not downloaded': 'डाउनलोड नहीं हुआ',
  Use: 'उपयोग करें',
  Remove: 'हटाएँ',
  Download: 'डाउनलोड करें',
  'Downloading…': 'डाउनलोड हो रहा है…',
  Active: 'सक्रिय',
  'Downloaded packs': 'डाउनलोड किए गए पैक',
  Common: 'सामान्य',
  'South Asian': 'दक्षिण एशियाई',
  'Middle East & Asia': 'मध्य पूर्व और एशिया',
  'More languages': 'अन्य भाषाएँ',
  'Local project storage is unavailable in this browser.':
    'इस ब्राउज़र में स्थानीय प्रोजेक्ट स्टोरेज उपलब्ध नहीं है।',
  'No saved projects yet. Upload a document and it will autosave here.':
    'अभी कोई सेव प्रोजेक्ट नहीं है। दस्तावेज़ अपलोड करें और वह यहाँ ऑटोसेव हो जाएगा।',
  'File too large for local autosave': 'स्थानीय ऑटोसेव के लिए फ़ाइल बहुत बड़ी है',
  'Autosave unavailable': 'ऑटोसेव उपलब्ध नहीं',
  'Opening saved project…': 'सेव प्रोजेक्ट खोला जा रहा है…',
  'Could not reopen project': 'प्रोजेक्ट फिर से नहीं खुल सका',
  'Packaging project…': 'प्रोजेक्ट पैकेज किया जा रहा है…',
  'Opening project file…': 'प्रोजेक्ट फ़ाइल खोली जा रही है…',
  'Saving locally…': 'स्थानीय रूप से सेव किया जा रहा है…',
  'Drag to move annotation': 'एनोटेशन मूव करने के लिए खींचें',
  'Delete annotation': 'एनोटेशन हटाएँ',
  'Type here…': 'यहाँ टाइप करें…',
  'Drag to move': 'मूव करने के लिए खींचें',
  'Drag to move object': 'ऑब्जेक्ट मूव करने के लिए खींचें',
  'Delete object': 'ऑब्जेक्ट हटाएँ',
  'Resize object': 'ऑब्जेक्ट का आकार बदलें',
  'Drag to resize': 'आकार बदलने के लिए खींचें',
  'Select and scroll to object': 'ऑब्जेक्ट चुनें और उस तक स्क्रॉल करें',
  'Edit / rename text': 'टेक्स्ट संपादित / नाम बदलें',
  'Edit or rename text annotation': 'टेक्स्ट एनोटेशन संपादित करें या नाम बदलें',
  'Blank page': 'खाली पेज',
  'Delete custom preset': 'कस्टम प्रीसेट हटाएँ',
  'Click a word to match its size and position, English OCR. Smart fields can scan pages for invoice data.':
    'आकार और स्थिति मिलाने के लिए शब्द पर क्लिक करें, अंग्रेज़ी OCR से। स्मार्ट फ़ील्ड पेजों में इनवॉइस डेटा खोज सकती हैं।',
  'Click a word to match its size and position, Hindi OCR. Smart fields can scan pages for invoice data.':
    'आकार और स्थिति मिलाने के लिए शब्द पर क्लिक करें, हिंदी OCR से। स्मार्ट फ़ील्ड पेजों में इनवॉइस डेटा खोज सकती हैं।',

  // OCR language names
  English: 'अंग्रेज़ी',
  Hindi: 'हिंदी',
  Spanish: 'स्पेनिश',
  French: 'फ़्रेंच',
  German: 'जर्मन',
  Portuguese: 'पुर्तगाली',
  Italian: 'इतालवी',
  Dutch: 'डच',
  Russian: 'रूसी',
  Polish: 'पोलिश',
  Ukrainian: 'यूक्रेनी',
  Turkish: 'तुर्की',
  Vietnamese: 'वियतनामी',
  Indonesian: 'इंडोनेशियाई',
  Swedish: 'स्वीडिश',
  Romanian: 'रोमानियाई',
  Czech: 'चेक',
  Greek: 'यूनानी',
  Hungarian: 'हंगेरियाई',
  Finnish: 'फ़िनिश',
  Danish: 'डेनिश',
  Norwegian: 'नॉर्वेजियाई',
  Bengali: 'बंगाली',
  Gujarati: 'गुजराती',
  Kannada: 'कन्नड़',
  Malayalam: 'मलयालम',
  Marathi: 'मराठी',
  Odia: 'ओड़िया',
  Punjabi: 'पंजाबी',
  Sinhala: 'सिंहल',
  Tamil: 'तमिल',
  Telugu: 'तेलुगु',
  Urdu: 'उर्दू',
  Arabic: 'अरबी',
  Persian: 'फ़ारसी',
  Hebrew: 'हिब्रू',
  Thai: 'थाई',
  Khmer: 'खमेर',
  Lao: 'लाओ',
  Burmese: 'बर्मी',
  Nepali: 'नेपाली',
  Japanese: 'जापानी',
  Korean: 'कोरियाई',
  'Chinese (Simplified)': 'चीनी (सरलीकृत)',
  'Chinese (Traditional)': 'चीनी (पारंपरिक)',
  Afrikaans: 'अफ़्रीकान्स',
  Amharic: 'अम्हारिक',
  Bulgarian: 'बुल्गारियाई',
  Catalan: 'कातालान',
  Croatian: 'क्रोएशियाई',
  Basque: 'बास्क',
  Galician: 'गैलिशियन',
  Armenian: 'आर्मेनियाई',
  Georgian: 'जॉर्जियाई',
  Kazakh: 'कज़ाख',
  Latvian: 'लातवियाई',
  Lithuanian: 'लिथुआनियाई',
  Slovak: 'स्लोवाक',
  Serbian: 'सर्बियाई',
  Swahili: 'स्वाहिली',
  Uzbek: 'उज़्बेक',
  Yoruba: 'योरूबा',
});

// Second expansion mirror (ar).
Object.assign(DICT.ar, {
  'Bypass — Document Studio': 'Bypass — استوديو المستندات',
  'Bypass home': 'الصفحة الرئيسية لـ Bypass',
  'Upload a PDF or image, annotate with text, shapes, signatures and redactions, detect invoice fields, and export clean PDFs or images — all in your browser.':
    'ارفع ملف PDF أو صورة، وأضف نصوصاً وأشكالاً وتوقيعات وطمساً، واكتشف حقول الفواتير، وصدّر ملفات PDF أو صوراً نظيفة — كل ذلك في متصفحك.',
  Features: 'الميزات',
  'PDF & image upload': 'رفع PDF والصور',
  'Smart annotations & shapes': 'تعليقات وأشكال ذكية',
  'Works offline': 'يعمل دون اتصال',
  'Quick tools': 'أدوات سريعة',
  'Sign in with Google': 'تسجيل الدخول باستخدام Google',
  'Demo mode opens the full editor locally without an account. If Google shows':
    'يفتح وضع العرض التجريبي المحرر الكامل محلياً دون حساب. إذا أظهر Google',
  "“Google hasn't verified this app”": '“لم يتحقق Google من هذا التطبيق”',
  ', choose': '، اختر',
  'Advanced → Continue': 'متقدم → متابعة',
  'or use demo mode.': 'أو استخدم وضع العرض التجريبي.',
  'By continuing with Google or demo mode, you agree to our':
    'بالمتابعة باستخدام Google أو وضع العرض التجريبي، فإنك توافق على',
  and: 'و',
  'Install Bypass as an app on this device': 'ثبّت Bypass كتطبيق على هذا الجهاز',
  'Interface language': 'لغة الواجهة',

  'Exit demo': 'إنهاء العرض التجريبي',
  'Bypass document studio': 'استوديو مستندات Bypass',
  'Document filename': 'اسم ملف المستند',
  'Click to rename document': 'انقر لإعادة تسمية المستند',
  History: 'السجل',
  'Toggle dark mode': 'تبديل الوضع الداكن',
  'Help and shortcuts': 'المساعدة والاختصارات',
  Objects: 'الكائنات',
  'Edit text tool': 'أداة تحرير النص',
  'Uploaded document annotation canvas': 'لوحة تعليقات المستند المرفوع',
  'Document annotation': 'تعليق المستند',
  'OCR language for word matching': 'لغة OCR لمطابقة الكلمات',
  'Document zoom controls': 'عناصر تحكم تكبير المستند',
  'Click the document to add text · Drag ⋮⋮ to move · Shift-click to multi-select':
    'انقر على المستند لإضافة نص · اسحب ⋮⋮ للتحريك · Shift-انقر للتحديد المتعدد',
  'Zoom with controls, pinch, or Ctrl + scroll · Export as A4/Letter PDF, PNG or JPG · Everything runs on this device':
    'كبّر بعناصر التحكم أو بالقرص أو بـ Ctrl + التمرير · صدّر بصيغة PDF A4/Letter أو PNG أو JPG · كل شيء يعمل على هذا الجهاز',
  'Export extras': 'خيارات تصدير إضافية',
  'Annotation font': 'خط التعليق',
  'Annotation font size': 'حجم خط التعليق',
  Text: 'نص',
  'Selected object actions': 'إجراءات الكائن المحدد',
  'Delete selected': 'حذف المحدد',
  'Duplicate selected': 'تكرار المحدد',
  Duplicate: 'تكرار',
  Delete: 'حذف',
  Open: 'فتح',
  'Your current document and annotations autosave on this device as you work. Reopen recent projects below, or move a project between devices with a':
    'يُحفظ مستندك الحالي وتعليقاتك تلقائياً على هذا الجهاز أثناء العمل. أعد فتح المشاريع الأخيرة أدناه، أو انقل مشروعاً بين الأجهزة باستخدام ملف',
  'file.': '.',
  'Add up to 30 PDFs or images and convert them all to PDF or images. Batch runs on the original files and downloads results automatically.':
    'أضف حتى 30 ملف PDF أو صورة وحوّلها كلها إلى PDF أو صور. تعمل الدفعة على الملفات الأصلية وتنزّل النتائج تلقائياً.',
  'Pick PDFs or images, choose an output format, then process.':
    'اختر ملفات PDF أو صوراً، وحدّد صيغة الإخراج، ثم ابدأ المعالجة.',
  'PDF, PNG or JPG': 'PDF أو PNG أو JPG',
  'PDF · A4 portrait': 'PDF · A4 عمودي',
  'PDF · A4 landscape': 'PDF · A4 أفقي',
  'PDF · Letter portrait': 'PDF · Letter عمودي',
  'PDF · Letter landscape': 'PDF · Letter أفقي',
  'PNG images': 'صور PNG',
  'JPG images': 'صور JPG',
  'Checking offline storage…': 'جارٍ التحقق من التخزين دون اتصال…',
  'Search OCR language packs': 'ابحث في حزم لغات OCR',
  'Available OCR language packs': 'حزم لغات OCR المتاحة',
  'Close OCR language packs': 'إغلاق حزم لغات OCR',
  'Custom Tesseract language code': 'رمز لغة Tesseract مخصص',
  'Codes come from the Tesseract': 'الرموز مأخوذة من مجموعة',
  'collection. Downloaded packs work offline with OCR and searchable PDF exports.':
    'tessdata_fast. تعمل الحزم التي تم تنزيلها دون اتصال مع OCR وتصدير PDF القابل للبحث.',
  'No language packs match that search. You can still add a Tesseract code above.':
    'لا توجد حزم لغات تطابق هذا البحث. يمكنك مع ذلك إضافة رمز Tesseract أعلاه.',
  'Offline storage status is unavailable.': 'حالة التخزين دون اتصال غير متاحة.',
  'Bundled · offline': 'مضمّنة · دون اتصال',
  'Cached · offline': 'محفوظة · دون اتصال',
  'Not downloaded': 'غير منزّلة',
  Use: 'استخدام',
  Remove: 'إزالة',
  Download: 'تنزيل',
  'Downloading…': 'جارٍ التنزيل…',
  Active: 'نشطة',
  'Downloaded packs': 'الحزم المنزّلة',
  Common: 'الشائعة',
  'South Asian': 'جنوب آسيا',
  'Middle East & Asia': 'الشرق الأوسط وآسيا',
  'More languages': 'لغات أخرى',
  'Local project storage is unavailable in this browser.':
    'تخزين المشاريع المحلي غير متاح في هذا المتصفح.',
  'No saved projects yet. Upload a document and it will autosave here.':
    'لا توجد مشاريع محفوظة بعد. ارفع مستنداً وسيُحفظ تلقائياً هنا.',
  'File too large for local autosave': 'الملف أكبر من أن يُحفظ تلقائياً محلياً',
  'Autosave unavailable': 'الحفظ التلقائي غير متاح',
  'Opening saved project…': 'جارٍ فتح المشروع المحفوظ…',
  'Could not reopen project': 'تعذّرت إعادة فتح المشروع',
  'Packaging project…': 'جارٍ تجهيز المشروع…',
  'Opening project file…': 'جارٍ فتح ملف المشروع…',
  'Saving locally…': 'جارٍ الحفظ محلياً…',
  'Drag to move annotation': 'اسحب لتحريك التعليق',
  'Delete annotation': 'حذف التعليق',
  'Type here…': 'اكتب هنا…',
  'Drag to move': 'اسحب للتحريك',
  'Drag to move object': 'اسحب لتحريك الكائن',
  'Delete object': 'حذف الكائن',
  'Resize object': 'تغيير حجم الكائن',
  'Drag to resize': 'اسحب لتغيير الحجم',
  'Select and scroll to object': 'تحديد الكائن والتمرير إليه',
  'Edit / rename text': 'تحرير / إعادة تسمية النص',
  'Edit or rename text annotation': 'تحرير تعليق النص أو إعادة تسميته',
  'Blank page': 'صفحة فارغة',
  'Delete custom preset': 'حذف الإعداد المسبق المخصص',
  'Click a word to match its size and position, English OCR. Smart fields can scan pages for invoice data.':
    'انقر على كلمة لمطابقة حجمها وموضعها، باستخدام OCR الإنجليزية. يمكن للحقول الذكية فحص الصفحات بحثاً عن بيانات الفاتورة.',
  'Click a word to match its size and position, Hindi OCR. Smart fields can scan pages for invoice data.':
    'انقر على كلمة لمطابقة حجمها وموضعها، باستخدام OCR الهندية. يمكن للحقول الذكية فحص الصفحات بحثاً عن بيانات الفاتورة.',

  // OCR language names
  English: 'الإنجليزية',
  Hindi: 'الهندية',
  Spanish: 'الإسبانية',
  French: 'الفرنسية',
  German: 'الألمانية',
  Portuguese: 'البرتغالية',
  Italian: 'الإيطالية',
  Dutch: 'الهولندية',
  Russian: 'الروسية',
  Polish: 'البولندية',
  Ukrainian: 'الأوكرانية',
  Turkish: 'التركية',
  Vietnamese: 'الفيتنامية',
  Indonesian: 'الإندونيسية',
  Swedish: 'السويدية',
  Romanian: 'الرومانية',
  Czech: 'التشيكية',
  Greek: 'اليونانية',
  Hungarian: 'المجرية',
  Finnish: 'الفنلندية',
  Danish: 'الدنماركية',
  Norwegian: 'النرويجية',
  Bengali: 'البنغالية',
  Gujarati: 'الغوجاراتية',
  Kannada: 'الكانادية',
  Malayalam: 'المالايالامية',
  Marathi: 'الماراثية',
  Odia: 'الأودية',
  Punjabi: 'البنجابية',
  Sinhala: 'السنهالية',
  Tamil: 'التاميلية',
  Telugu: 'التيلوغوية',
  Urdu: 'الأردية',
  Arabic: 'العربية',
  Persian: 'الفارسية',
  Hebrew: 'العبرية',
  Thai: 'التايلاندية',
  Khmer: 'الخميرية',
  Lao: 'اللاوية',
  Burmese: 'البورمية',
  Nepali: 'النيبالية',
  Japanese: 'اليابانية',
  Korean: 'الكورية',
  'Chinese (Simplified)': 'الصينية (المبسطة)',
  'Chinese (Traditional)': 'الصينية (التقليدية)',
  Afrikaans: 'الأفريكانية',
  Amharic: 'الأمهرية',
  Bulgarian: 'البلغارية',
  Catalan: 'الكتالونية',
  Croatian: 'الكرواتية',
  Basque: 'الباسكية',
  Galician: 'الغاليسية',
  Armenian: 'الأرمنية',
  Georgian: 'الجورجية',
  Kazakh: 'الكازاخية',
  Latvian: 'اللاتفية',
  Lithuanian: 'الليتوانية',
  Slovak: 'السلوفاكية',
  Serbian: 'الصربية',
  Swahili: 'السواحيلية',
  Uzbek: 'الأوزبكية',
  Yoruba: 'اليوروبا',
});

// Third expansion: help/install guide, editor errors and progress messages (hi).
Object.assign(DICT.hi, {
  'Sign below with a mouse, finger or stylus, or upload a PNG/JPG signature image. The signature is placed on the current page and can be dragged and resized.':
    'माउस, उंगली या स्टाइलस से नीचे हस्ताक्षर करें, या PNG/JPG हस्ताक्षर इमेज अपलोड करें। हस्ताक्षर वर्तमान पेज पर रखा जाता है और उसे खींचकर व आकार बदलकर समायोजित किया जा सकता है।',
  'Signature drawing pad': 'हस्ताक्षर ड्रॉइंग पैड',
  'Signature ink color': 'हस्ताक्षर की स्याही का रंग',
  'Add a stamp or ready-made text to the current page. Save your own stamp labels below, or select an annotation and save it as a preset.':
    'वर्तमान पेज में स्टैम्प या तैयार टेक्स्ट जोड़ें। नीचे अपने स्टैम्प लेबल सेव करें, या कोई एनोटेशन चुनकर उसे प्रीसेट के रूप में सेव करें।',
  'Questions or feedback? Email': 'कोई सवाल या सुझाव? ईमेल करें',
  'or open an issue on GitHub. Include your browser, device and steps to reproduce so we can help faster.':
    'या GitHub पर इश्यू खोलें। तेज़ मदद के लिए अपना ब्राउज़र, डिवाइस और समस्या दोहराने के चरण लिखें।',
  'Text (T):': 'टेक्स्ट (T):',
  'click anywhere on the page; on PDFs it snaps to the clicked word. Drag ⋮⋮ to move.':
    'पेज पर कहीं भी क्लिक करें; PDF में यह क्लिक किए शब्द पर स्नैप होता है। मूव करने के लिए ⋮⋮ खींचें।',
  'Shapes:': 'आकृतियाँ:',
  'rectangle, circle, arrow, check, highlighter, whiteout and black redaction. Click the page to place, drag the corner ⤢ to resize.':
    'आयत, वृत्त, तीर, चेक, हाइलाइटर, व्हाइटआउट और ब्लैक रिडैक्शन। रखने के लिए पेज पर क्लिक करें, आकार बदलने के लिए कोना ⤢ खींचें।',
  'Signature & Stamps:': 'हस्ताक्षर और स्टैम्प:',
  'draw or upload a signature, or use one-tap PAID/APPROVED stamps.':
    'हस्ताक्षर बनाएँ या अपलोड करें, या एक टैप वाले PAID/APPROVED स्टैम्प इस्तेमाल करें।',
  'Whiteout & redaction': 'व्हाइटआउट और रिडैक्शन',
  'cover the page content beneath them in exports too.':
    'एक्सपोर्ट में भी इनके नीचे का पेज कंटेंट ढक जाता है।',
  'Undo / redo': 'पूर्ववत / फिर से करें',
  'Copy / paste / duplicate': 'कॉपी / पेस्ट / डुप्लिकेट',
  'Delete selected ·': 'चयनित हटाएँ ·',
  '+click multi-select': '+क्लिक मल्टी-सेलेक्ट',
  'Back to Text tool / clear selection': 'टेक्स्ट टूल पर वापस जाएँ / चयन हटाएँ',
  'Zoom in / out / fit': 'ज़ूम इन / आउट / फ़िट',
  'Pinch or': 'पिंच करें या',
  '+scroll Zoom toward fingers / cursor': '+स्क्रॉल उंगलियों / कर्सर की ओर ज़ूम करें',
  'Export as A4 or Letter PDF (portrait or landscape), PNG/JPG (current or all pages), print, or share.':
    'A4 या Letter PDF (पोर्ट्रेट या लैंडस्केप), PNG/JPG (वर्तमान या सभी पेज) के रूप में एक्सपोर्ट करें, प्रिंट करें या शेयर करें।',
  'Zoom never affects exports — pages are captured at full 794px width.':
    'ज़ूम एक्सपोर्ट को कभी प्रभावित नहीं करता — पेज पूरी 794px चौड़ाई में कैप्चर होते हैं।',
  'The app, fonts, PDF renderer, OCR (English & Hindi) work offline after first load. Extra OCR languages download on demand.':
    'ऐप, फ़ॉन्ट, PDF रेंडरर और OCR (अंग्रेज़ी और हिंदी) पहली बार लोड होने के बाद ऑफ़लाइन काम करते हैं। अतिरिक्त OCR भाषाएँ ज़रूरत पर डाउनलोड होती हैं।',
  'Documents autosave locally in your browser so you can resume later.':
    'दस्तावेज़ आपके ब्राउज़र में स्थानीय रूप से ऑटोसेव होते हैं ताकि आप बाद में जारी रख सकें।',
  'to reopen, or save/open a portable': 'से फिर से खोलें, या पोर्टेबल',
  'for multiple files.': 'कई फ़ाइलों के लिए।',
  'Files never leave your device — there is no upload server.':
    'फ़ाइलें कभी आपका डिवाइस नहीं छोड़तीं — कोई अपलोड सर्वर नहीं है।',
  'Google Sign‑In': 'Google साइन‑इन',
  'The app uses "Sign in with Google" via the open standard OIDC flow. On first use, Google may show “Google hasn\'t verified this app”. This is safe — the app only requests basic profile/email data and has no backend server.':
    'ऐप खुले मानक OIDC फ़्लो के ज़रिए "Google से साइन इन" का उपयोग करता है। पहली बार उपयोग पर Google “Google ने इस ऐप को सत्यापित नहीं किया है” दिखा सकता है। यह सुरक्षित है — ऐप केवल बुनियादी प्रोफ़ाइल/ईमेल डेटा माँगता है और इसका कोई बैकएंड सर्वर नहीं है।',
  'If you see that message:': 'अगर आपको यह संदेश दिखे:',
  'Choose “Advanced” → “Continue”': '“उन्नत” → “जारी रखें” चुनें',
  'Sign in with your Google account': 'अपने Google खाते से साइन इन करें',
  'Or skip sign‑in and use the app in demo mode (no account needed)':
    'या साइन‑इन छोड़कर डेमो मोड में ऐप इस्तेमाल करें (खाते की ज़रूरत नहीं)',
  'Use Bypass as an app for a full-screen window, a taskbar or home-screen icon, and offline access. Everything still runs on this device.':
    'फ़ुल-स्क्रीन विंडो, टास्कबार या होम-स्क्रीन आइकन और ऑफ़लाइन एक्सेस के लिए Bypass को ऐप के रूप में इस्तेमाल करें। सब कुछ अब भी इसी डिवाइस पर चलता है।',
  'In Chrome or Edge, use the': 'Chrome या Edge में,',
  'icon in the address bar (or': 'आइकन पता बार में इस्तेमाल करें (या',
  '⋮ → Cast, save and share → Install page as app':
    '⋮ → कास्ट, सेव और शेयर → पेज को ऐप के रूप में इंस्टॉल करें',
  '). On Safari for macOS choose': ')। macOS के Safari में',
  'File → Add to Dock': 'फ़ाइल → Dock में जोड़ें',
  '. Prefer a standalone app? Download the latest Windows, macOS or Linux installer from GitHub Releases.':
    ' चुनें। स्टैंडअलोन ऐप चाहिए? GitHub Releases से नवीनतम Windows, macOS या Linux इंस्टॉलर डाउनलोड करें।',
  'Open this site in Chrome and tap': 'इस साइट को Chrome में खोलें और',
  '(or': '(या',
  '⋮ → Install app': '⋮ → ऐप इंस्टॉल करें',
  '). Prefer a standalone app? Download the latest APK from GitHub Releases and allow installing unknown apps when prompted.':
    ')। स्टैंडअलोन ऐप चाहिए? GitHub Releases से नवीनतम APK डाउनलोड करें और पूछे जाने पर अज्ञात ऐप इंस्टॉल करने की अनुमति दें।',
  'iPhone & iPad': 'iPhone और iPad',
  'Open this site in': 'इस साइट को',
  ', tap': 'में खोलें, टैप करें',
  ', then': ', फिर',
  'Add to Home Screen': 'होम स्क्रीन में जोड़ें',
  'and choose': 'चुनें और',
  '. It opens full-screen and works offline — no App Store download is needed.':
    ' दबाएँ। यह फ़ुल-स्क्रीन में खुलता है और ऑफ़लाइन काम करता है — App Store से डाउनलोड की ज़रूरत नहीं।',
  'After the first visit, the app, fonts, PDF renderer and English/Hindi OCR are cached on your device. Export as PDF, PNG or JPG even without internet.':
    'पहली विज़िट के बाद ऐप, फ़ॉन्ट, PDF रेंडरर और अंग्रेज़ी/हिंदी OCR आपके डिवाइस पर कैश हो जाते हैं। बिना इंटरनेट भी PDF, PNG या JPG एक्सपोर्ट करें।',
  'Your files never leave this device. On the same browser, the installed app shares your saved projects and theme.':
    'आपकी फ़ाइलें कभी इस डिवाइस से बाहर नहीं जातीं। उसी ब्राउज़र में इंस्टॉल ऐप आपके सेव प्रोजेक्ट और थीम साझा करता है।',
  'Bypass Document Studio requires JavaScript to run.':
    'Bypass Document Studio चलाने के लिए JavaScript ज़रूरी है।',
  Share: 'शेयर',
  Add: 'जोड़ें',
  Desktop: 'डेस्कटॉप',
  Mobile: 'मोबाइल',
  or: 'या',
  'e.g. COPY': 'उदा. COPY',

  // Errors, progress and status messages
  'Choose a PDF, PNG, or JPG file to begin.': 'शुरू करने के लिए PDF, PNG या JPG फ़ाइल चुनें।',
  'The PDF renderer did not load. Reload the app and try again.':
    'PDF रेंडरर लोड नहीं हुआ। ऐप रीलोड करके फिर से प्रयास करें।',
  'Tesseract.js did not load.': 'Tesseract.js लोड नहीं हुआ।',
  'Tesseract.js did not load. OCR is unavailable; text will use default size.':
    'Tesseract.js लोड नहीं हुआ। OCR उपलब्ध नहीं है; टेक्स्ट डिफ़ॉल्ट आकार का उपयोग करेगा।',
  'Scanning…': 'स्कैन हो रहा है…',
  'No invoice fields were detected on this document.':
    'इस दस्तावेज़ में कोई इनवॉइस फ़ील्ड नहीं मिली।',
  'Could not scan this document. Try again or check the OCR language.':
    'इस दस्तावेज़ को स्कैन नहीं किया जा सका। फिर से प्रयास करें या OCR भाषा जाँचें।',
  'One-tap stamps & form fillers': 'एक-टैप स्टैम्प और फ़ॉर्म भरने वाले',
  'Your presets': 'आपके प्रीसेट',
  'Assembling PDF pages…': 'PDF पेज जोड़े जा रहे हैं…',
  'Cleaning document metadata…': 'दस्तावेज़ मेटाडेटा साफ़ किया जा रहा है…',
  'Finishing PDF…': 'PDF पूरा किया जा रहा है…',
  'Saving searchable PDF…': 'सर्च करने योग्य PDF सेव हो रहा है…',
  'Saving ZIP…': 'ZIP सेव हो रहा है…',
  'Preparing…': 'तैयार किया जा रहा है…',
  'Preparing searchable PDF…': 'सर्च करने योग्य PDF तैयार किया जा रहा है…',
  'Preparing PDF…': 'PDF तैयार किया जा रहा है…',
  'Preparing ZIP…': 'ZIP तैयार किया जा रहा है…',
  'Preparing images…': 'इमेज तैयार की जा रही हैं…',
  'Preparing print…': 'प्रिंट तैयार किया जा रहा है…',
  'Preparing share…': 'शेयर तैयार किया जा रहा है…',
  'Preparing searchable PDF': 'सर्च करने योग्य PDF तैयार किया जा रहा है',
  'Preparing PDF': 'PDF तैयार किया जा रहा है',
  'Preparing ZIP': 'ZIP तैयार किया जा रहा है',
  'Preparing images': 'इमेज तैयार की जा रही हैं',
  'Preparing print': 'प्रिंट तैयार किया जा रहा है',
  'Preparing share': 'शेयर तैयार किया जा रहा है',
  'Printing was canceled.': 'प्रिंटिंग रद्द कर दी गई।',
  'The export could not be completed. Please try again.':
    'एक्सपोर्ट पूरा नहीं हो सका। फिर से प्रयास करें।',
  'The Unicode font engine for searchable PDFs did not load.':
    'सर्च करने योग्य PDF के लिए Unicode फ़ॉन्ट इंजन लोड नहीं हुआ।',
  'The PDF library for searchable exports did not load.':
    'सर्च करने योग्य एक्सपोर्ट के लिए PDF लाइब्रेरी लोड नहीं हुई।',
  'The OCR language pack could not be loaded.': 'OCR भाषा पैक लोड नहीं हो सका।',
  'The ZIP library did not load.': 'ZIP लाइब्रेरी लोड नहीं हुई।',
  'Enter a valid language code (for example: nld or jpn).':
    'मान्य भाषा कोड दर्ज करें (उदाहरण: nld या jpn)।',
  'Offline storage is not available in this browser.':
    'इस ब्राउज़र में ऑफ़लाइन स्टोरेज उपलब्ध नहीं है।',
  'Use a Tesseract language code like nld, jpn or chi_sim.':
    'nld, jpn या chi_sim जैसा Tesseract भाषा कोड उपयोग करें।',
  'Could not remove that OCR pack.': 'वह OCR पैक हटाया नहीं जा सका।',
  'Download pack': 'पैक डाउनलोड करें',
  'Processing…': 'प्रोसेस हो रहा है…',
  'Building combined PDF…': 'संयुक्त PDF बनाया जा रहा है…',
  'Could not process this file.': 'इस फ़ाइल को प्रोसेस नहीं किया जा सका।',
  'Batch processing failed. Try fewer files.':
    'बैच प्रोसेसिंग विफल रही। कम फ़ाइलों के साथ प्रयास करें।',
  'Export libraries did not load. Reload and try again.':
    'एक्सपोर्ट लाइब्रेरी लोड नहीं हुईं। रीलोड करके फिर से प्रयास करें।',
  'No pages rendered.': 'कोई पेज रेंडर नहीं हुआ।',
  'Untitled document': 'शीर्षकहीन दस्तावेज़',
  'This is not a valid .bypass project file.': 'यह मान्य .bypass प्रोजेक्ट फ़ाइल नहीं है।',
  'open project': 'प्रोजेक्ट खोलें',
  'import project': 'प्रोजेक्ट आयात करें',
  'Annotation layer missing.': 'एनोटेशन लेयर गायब है।',
  'The document canvas has no measurable dimensions.':
    'दस्तावेज़ कैनवास के माप उपलब्ध नहीं हैं।',
  'The document click has invalid coordinates.': 'दस्तावेज़ क्लिक के निर्देशांक अमान्य हैं।',
  'The document canvas could not be mapped to its source image.':
    'दस्तावेज़ कैनवास को उसकी स्रोत इमेज से मैप नहीं किया जा सका।',
  'A canvas context could not be created for OCR.': 'OCR के लिए कैनवास कॉन्टेक्स्ट नहीं बनाया जा सका।',
  'There are no pages to export.': 'एक्सपोर्ट करने के लिए कोई पेज नहीं है।',
  'The PDF writer is not loaded. Reload the app and try again.':
    'PDF राइटर लोड नहीं है। ऐप रीलोड करके फिर से प्रयास करें।',
  'Nothing to capture.': 'कैप्चर करने के लिए कुछ नहीं है।',
  'The page renderer is not loaded. Reload the app and try again.':
    'पेज रेंडरर लोड नहीं है। ऐप रीलोड करके फिर से प्रयास करें।',
  'No pages were found in that file.': 'उस फ़ाइल में कोई पेज नहीं मिला।',
  'Could not read the Google profile. Please try again.':
    'Google प्रोफ़ाइल पढ़ी नहीं जा सकी। फिर से प्रयास करें।',
  'Loading Google sign-in…': 'Google साइन-इन लोड हो रहा है…',
  'Google sign-in failed or was canceled. Please try again.':
    'Google साइन-इन विफल रहा या रद्द हो गया। फिर से प्रयास करें।',
  'Google sign-in did not return a credential. Please try again.':
    'Google साइन-इन से कोई क्रेडेंशियल नहीं मिला। फिर से प्रयास करें।',
  'Native Google sign-in is configured for Android and iOS only.':
    'नेटिव Google साइन-इन केवल Android और iOS के लिए कॉन्फ़िगर है।',
  'Native Google sign-in is not supported on this device.':
    'इस डिवाइस पर नेटिव Google साइन-इन समर्थित नहीं है।',
  'The native Google sign-in response did not contain an ID token.':
    'नेटिव Google साइन-इन प्रतिक्रिया में ID टोकन नहीं था।',
  'Bypass is already installed on this device.': 'Bypass इस डिवाइस पर पहले से इंस्टॉल है।',
  'This browser can install Bypass as an app right now.':
    'यह ब्राउज़र अभी Bypass को ऐप के रूप में इंस्टॉल कर सकता है।',
  'On iPhone and iPad, tap Share → Add to Home Screen in Safari to install.':
    'iPhone और iPad पर, इंस्टॉल करने के लिए Safari में शेयर → होम स्क्रीन में जोड़ें पर टैप करें।',
  Selection: 'चयन',
  Shape: 'आकृति',
  'Move page up': 'पेज ऊपर ले जाएँ',
  'Move page down': 'पेज नीचे ले जाएँ',
  'Rotate page 90°': 'पेज 90° घुमाएँ',
  'Duplicate page': 'पेज डुप्लिकेट करें',
  'Delete page': 'पेज हटाएँ',
  'Page thumbnails': 'पेज थंबनेल',
});

// Third expansion mirror (ar).
Object.assign(DICT.ar, {
  'Sign below with a mouse, finger or stylus, or upload a PNG/JPG signature image. The signature is placed on the current page and can be dragged and resized.':
    'وقّع أدناه بالماوس أو الإصبع أو القلم، أو ارفع صورة توقيع PNG/JPG. يُوضع التوقيع على الصفحة الحالية ويمكن سحبه وتغيير حجمه.',
  'Signature drawing pad': 'لوحة رسم التوقيع',
  'Signature ink color': 'لون حبر التوقيع',
  'Add a stamp or ready-made text to the current page. Save your own stamp labels below, or select an annotation and save it as a preset.':
    'أضف ختماً أو نصاً جاهزاً إلى الصفحة الحالية. احفظ تسميات الأختام الخاصة بك أدناه، أو حدّد تعليقاً واحفظه كإعداد مسبق.',
  'Questions or feedback? Email': 'لديك سؤال أو ملاحظات؟ راسلنا عبر البريد',
  'or open an issue on GitHub. Include your browser, device and steps to reproduce so we can help faster.':
    'أو افتح تذكرة على GitHub. اذكر متصفحك وجهازك وخطوات إعادة المشكلة لنتمكن من مساعدتك بشكل أسرع.',
  'Text (T):': 'النص (T):',
  'click anywhere on the page; on PDFs it snaps to the clicked word. Drag ⋮⋮ to move.':
    'انقر في أي مكان على الصفحة؛ وفي ملفات PDF يلتصق بالكلمة التي تنقر عليها. اسحب ⋮⋮ للتحريك.',
  'Shapes:': 'الأشكال:',
  'rectangle, circle, arrow, check, highlighter, whiteout and black redaction. Click the page to place, drag the corner ⤢ to resize.':
    'مستطيل ودائرة وسهم وعلامة صح وقلم تظليل وتغطية بيضاء وطمس أسود. انقر على الصفحة للوضع، واسحب الزاوية ⤢ لتغيير الحجم.',
  'Signature & Stamps:': 'التوقيع والأختام:',
  'draw or upload a signature, or use one-tap PAID/APPROVED stamps.':
    'ارسم توقيعاً أو ارفعه، أو استخدم أختام PAID/APPROVED بلمسة واحدة.',
  'Whiteout & redaction': 'التغطية البيضاء والطمس',
  'cover the page content beneath them in exports too.':
    'يغطيان محتوى الصفحة تحتهما في التصدير أيضاً.',
  'Undo / redo': 'تراجع / إعادة',
  'Copy / paste / duplicate': 'نسخ / لصق / تكرار',
  'Delete selected ·': 'حذف المحدد ·',
  '+click multi-select': '+نقرة تحديد متعدد',
  'Back to Text tool / clear selection': 'العودة إلى أداة النص / مسح التحديد',
  'Zoom in / out / fit': 'تكبير / تصغير / ملاءمة',
  'Pinch or': 'اقرص أو',
  '+scroll Zoom toward fingers / cursor': '+مرّر للتكبير نحو الإصبع / المؤشر',
  'Export as A4 or Letter PDF (portrait or landscape), PNG/JPG (current or all pages), print, or share.':
    'صدّر بصيغة PDF A4 أو Letter (عمودي أو أفقي)، أو PNG/JPG (الصفحة الحالية أو كل الصفحات)، أو اطبع، أو شارك.',
  'Zoom never affects exports — pages are captured at full 794px width.':
    'التكبير لا يؤثر أبداً على التصدير — تُلتقط الصفحات بعرض 794px كامل.',
  'The app, fonts, PDF renderer, OCR (English & Hindi) work offline after first load. Extra OCR languages download on demand.':
    'يعمل التطبيق والخطوط وعارض PDF وOCR (الإنجليزية والهندية) دون اتصال بعد التحميل الأول. تُنزَّل لغات OCR الإضافية عند الطلب.',
  'Documents autosave locally in your browser so you can resume later.':
    'تُحفظ المستندات تلقائياً محلياً في متصفحك لتتمكن من المتابعة لاحقاً.',
  'to reopen, or save/open a portable': 'لإعادة الفتح، أو احفظ/افتح ملف',
  'for multiple files.': 'لملفات متعددة.',
  'Files never leave your device — there is no upload server.':
    'لا تغادر ملفاتك جهازك أبداً — لا يوجد خادم رفع.',
  'Google Sign‑In': 'تسجيل الدخول عبر Google',
  'The app uses "Sign in with Google" via the open standard OIDC flow. On first use, Google may show “Google hasn\'t verified this app”. This is safe — the app only requests basic profile/email data and has no backend server.':
    'يستخدم التطبيق "تسجيل الدخول عبر Google" عبر تدفق OIDC المعياري المفتوح. عند أول استخدام، قد يعرض Google “لم يتحقق Google من هذا التطبيق”. هذا آمن — يطلب التطبيق بيانات الملف الشخصي/البريد الأساسية فقط وليس له خادم خلفي.',
  'If you see that message:': 'إذا ظهرت لك هذه الرسالة:',
  'Choose “Advanced” → “Continue”': 'اختر “متقدم” → “متابعة”',
  'Sign in with your Google account': 'سجّل الدخول بحساب Google الخاص بك',
  'Or skip sign‑in and use the app in demo mode (no account needed)':
    'أو تخطَّ تسجيل الدخول واستخدم التطبيق في وضع العرض التجريبي (لا حاجة إلى حساب)',
  'Use Bypass as an app for a full-screen window, a taskbar or home-screen icon, and offline access. Everything still runs on this device.':
    'استخدم Bypass كتطبيق للحصول على نافذة ملء الشاشة وأيقونة في شريط المهام أو الشاشة الرئيسية ووصول دون اتصال. كل شيء لا يزال يعمل على هذا الجهاز.',
  'In Chrome or Edge, use the': 'في Chrome أو Edge، استخدم',
  'icon in the address bar (or': 'أيقونة التثبيت في شريط العنوان (أو',
  '⋮ → Cast, save and share → Install page as app':
    '⋮ → بث وحفظ ومشاركة → تثبيت الصفحة كتطبيق',
  '). On Safari for macOS choose': '). في Safari على macOS اختر',
  'File → Add to Dock': 'ملف → إضافة إلى Dock',
  '. Prefer a standalone app? Download the latest Windows, macOS or Linux installer from GitHub Releases.':
    '. تفضّل تطبيقاً مستقلاً؟ نزّل أحدث مثبّت لـ Windows أو macOS أو Linux من إصدارات GitHub.',
  'Open this site in Chrome and tap': 'افتح هذا الموقع في Chrome وانقر على',
  '(or': '(أو',
  '⋮ → Install app': '⋮ → تثبيت التطبيق',
  '). Prefer a standalone app? Download the latest APK from GitHub Releases and allow installing unknown apps when prompted.':
    '). تفضّل تطبيقاً مستقلاً؟ نزّل أحدث APK من إصدارات GitHub واسمح بتثبيت التطبيقات غير المعروفة عند المطالبة.',
  'iPhone & iPad': 'iPhone وiPad',
  'Open this site in': 'افتح هذا الموقع في',
  ', tap': '، وانقر على',
  ', then': '، ثم',
  'Add to Home Screen': 'إضافة إلى الشاشة الرئيسية',
  'and choose': 'واختر',
  '. It opens full-screen and works offline — no App Store download is needed.':
    '. يُفتح بملء الشاشة ويعمل دون اتصال — لا حاجة للتنزيل من App Store.',
  'After the first visit, the app, fonts, PDF renderer and English/Hindi OCR are cached on your device. Export as PDF, PNG or JPG even without internet.':
    'بعد الزيارة الأولى، يُخزَّن التطبيق والخطوط وعارض PDF وOCR الإنجليزية/الهندية على جهازك. صدّر بصيغة PDF أو PNG أو JPG حتى دون إنترنت.',
  'Your files never leave this device. On the same browser, the installed app shares your saved projects and theme.':
    'لا تغادر ملفاتك هذا الجهاز أبداً. في المتصفح نفسه، يشارك التطبيق المثبّت مشاريعك المحفوظة وسمتك.',
  'Bypass Document Studio requires JavaScript to run.':
    'يتطلب Bypass Document Studio تشغيل JavaScript.',
  Share: 'مشاركة',
  Add: 'إضافة',
  Desktop: 'سطح المكتب',
  Mobile: 'جوّال',
  or: 'أو',
  'e.g. COPY': 'مثال: COPY',

  // Errors, progress and status messages
  'Choose a PDF, PNG, or JPG file to begin.': 'اختر ملف PDF أو PNG أو JPG للبدء.',
  'The PDF renderer did not load. Reload the app and try again.':
    'لم يتم تحميل عارض PDF. أعد تحميل التطبيق وحاول مجدداً.',
  'Tesseract.js did not load.': 'لم يتم تحميل Tesseract.js.',
  'Tesseract.js did not load. OCR is unavailable; text will use default size.':
    'لم يتم تحميل Tesseract.js. OCR غير متاح؛ سيُستخدم النص بالحجم الافتراضي.',
  'Scanning…': 'جارٍ الفحص…',
  'No invoice fields were detected on this document.':
    'لم يتم اكتشاف أي حقول فاتورة في هذا المستند.',
  'Could not scan this document. Try again or check the OCR language.':
    'تعذّر فحص هذا المستند. أعد المحاولة أو تحقق من لغة OCR.',
  'One-tap stamps & form fillers': 'أختام بلمسة واحدة وحقول نماذج',
  'Your presets': 'إعداداتك المسبقة',
  'Assembling PDF pages…': 'جارٍ تجميع صفحات PDF…',
  'Cleaning document metadata…': 'جارٍ تنظيف بيانات المستند الوصفية…',
  'Finishing PDF…': 'جارٍ إنهاء PDF…',
  'Saving searchable PDF…': 'جارٍ حفظ PDF القابل للبحث…',
  'Saving ZIP…': 'جارٍ حفظ ZIP…',
  'Preparing…': 'جارٍ التجهيز…',
  'Preparing searchable PDF…': 'جارٍ تجهيز PDF القابل للبحث…',
  'Preparing PDF…': 'جارٍ تجهيز PDF…',
  'Preparing ZIP…': 'جارٍ تجهيز ZIP…',
  'Preparing images…': 'جارٍ تجهيز الصور…',
  'Preparing print…': 'جارٍ تجهيز الطباعة…',
  'Preparing share…': 'جارٍ تجهيز المشاركة…',
  'Preparing searchable PDF': 'جارٍ تجهيز PDF القابل للبحث',
  'Preparing PDF': 'جارٍ تجهيز PDF',
  'Preparing ZIP': 'جارٍ تجهيز ZIP',
  'Preparing images': 'جارٍ تجهيز الصور',
  'Preparing print': 'جارٍ تجهيز الطباعة',
  'Preparing share': 'جارٍ تجهيز المشاركة',
  'Printing was canceled.': 'تم إلغاء الطباعة.',
  'The export could not be completed. Please try again.':
    'تعذّر إكمال التصدير. حاول مجدداً.',
  'The Unicode font engine for searchable PDFs did not load.':
    'لم يتم تحميل محرك خطوط Unicode لملفات PDF القابلة للبحث.',
  'The PDF library for searchable exports did not load.':
    'لم يتم تحميل مكتبة PDF للتصدير القابل للبحث.',
  'The OCR language pack could not be loaded.': 'تعذّر تحميل حزمة لغة OCR.',
  'The ZIP library did not load.': 'لم يتم تحميل مكتبة ZIP.',
  'Enter a valid language code (for example: nld or jpn).':
    'أدخل رمز لغة صالحاً (مثل: nld أو jpn).',
  'Offline storage is not available in this browser.':
    'التخزين دون اتصال غير متاح في هذا المتصفح.',
  'Use a Tesseract language code like nld, jpn or chi_sim.':
    'استخدم رمز لغة Tesseract مثل nld أو jpn أو chi_sim.',
  'Could not remove that OCR pack.': 'تعذّرت إزالة حزمة OCR تلك.',
  'Download pack': 'تنزيل الحزمة',
  'Processing…': 'جارٍ المعالجة…',
  'Building combined PDF…': 'جارٍ إنشاء PDF مدمج…',
  'Could not process this file.': 'تعذّرت معالجة هذا الملف.',
  'Batch processing failed. Try fewer files.': 'فشلت معالجة الدفعة. جرّب ملفات أقل.',
  'Export libraries did not load. Reload and try again.':
    'لم يتم تحميل مكتبات التصدير. أعد التحميل وحاول مجدداً.',
  'No pages rendered.': 'لم تُعرض أي صفحات.',
  'Untitled document': 'مستند بدون عنوان',
  'This is not a valid .bypass project file.': 'هذا ليس ملف مشروع .bypass صالحاً.',
  'open project': 'فتح مشروع',
  'import project': 'استيراد مشروع',
  'Annotation layer missing.': 'طبقة التعليقات مفقودة.',
  'The document canvas has no measurable dimensions.': 'لوحة المستند بلا أبعاد قابلة للقياس.',
  'The document click has invalid coordinates.': 'إحداثيات النقر على المستند غير صالحة.',
  'The document canvas could not be mapped to its source image.':
    'تعذّر ربط لوحة المستند بصورة المصدر.',
  'A canvas context could not be created for OCR.': 'تعذّر إنشاء سياق لوحة لـ OCR.',
  'There are no pages to export.': 'لا توجد صفحات للتصدير.',
  'The PDF writer is not loaded. Reload the app and try again.':
    'لم يتم تحميل كاتب PDF. أعد تحميل التطبيق وحاول مجدداً.',
  'Nothing to capture.': 'لا شيء لالتقاطه.',
  'The page renderer is not loaded. Reload the app and try again.':
    'لم يتم تحميل عارض الصفحات. أعد تحميل التطبيق وحاول مجدداً.',
  'No pages were found in that file.': 'لم يتم العثور على صفحات في ذلك الملف.',
  'Could not read the Google profile. Please try again.':
    'تعذّرت قراءة ملف Google الشخصي. حاول مجدداً.',
  'Loading Google sign-in…': 'جارٍ تحميل تسجيل الدخول عبر Google…',
  'Google sign-in failed or was canceled. Please try again.':
    'فشل تسجيل الدخول عبر Google أو أُلغي. حاول مجدداً.',
  'Google sign-in did not return a credential. Please try again.':
    'لم يُرجع تسجيل الدخول عبر Google أي بيانات اعتماد. حاول مجدداً.',
  'Native Google sign-in is configured for Android and iOS only.':
    'تسجيل الدخول الأصلي عبر Google مهيأ لـ Android وiOS فقط.',
  'Native Google sign-in is not supported on this device.':
    'تسجيل الدخول الأصلي عبر Google غير مدعوم على هذا الجهاز.',
  'The native Google sign-in response did not contain an ID token.':
    'لم تتضمن استجابة تسجيل الدخول الأصلي عبر Google رمز ID.',
  'Bypass is already installed on this device.': 'Bypass مثبّت بالفعل على هذا الجهاز.',
  'This browser can install Bypass as an app right now.':
    'يمكن لهذا المتصفح تثبيت Bypass كتطبيق الآن.',
  'On iPhone and iPad, tap Share → Add to Home Screen in Safari to install.':
    'على iPhone وiPad، انقر على مشاركة → إضافة إلى الشاشة الرئيسية في Safari للتثبيت.',
  Selection: 'تحديد',
  Shape: 'شكل',
  'Move page up': 'تحريك الصفحة لأعلى',
  'Move page down': 'تحريك الصفحة لأسفل',
  'Rotate page 90°': 'تدوير الصفحة 90°',
  'Duplicate page': 'تكرار الصفحة',
  'Delete page': 'حذف الصفحة',
  'Page thumbnails': 'مصغّرات الصفحات',
});

// Fourth expansion: tool labels, action names, storage/auth/export errors (hi).
Object.assign(DICT.hi, {
  'Document filename': 'दस्तावेज़ फ़ाइल नाम',
  'Click to rename document': 'दस्तावेज़ का नाम बदलने के लिए क्लिक करें',
  'Document annotation': 'दस्तावेज़ एनोटेशन',
  'Drag to move annotation': 'एनोटेशन खिसकाने के लिए खींचें',
  'Delete annotation': 'एनोटेशन हटाएँ',
  'Drag to move': 'खिसकाने के लिए खींचें',
  'Drag to move object': 'ऑब्जेक्ट खिसकाने के लिए खींचें',
  'Delete object': 'ऑब्जेक्ट हटाएँ',
  'Drag to resize': 'आकार बदलने के लिए खींचें',
  'Resize object': 'ऑब्जेक्ट का आकार बदलें',
  'Select and scroll to object': 'ऑब्जेक्ट चुनें और उस तक स्क्रॉल करें',
  'Edit / rename text': 'टेक्स्ट बदलें / नाम बदलें',
  'Edit or rename text annotation': 'टेक्स्ट एनोटेशन बदलें या नाम बदलें',
  'Restored document page': 'पुनर्स्थापित दस्तावेज़ पेज',
  'Signature image': 'हस्ताक्षर इमेज',
  Signature: 'हस्ताक्षर',
  'Upload a document before exporting.': 'एक्सपोर्ट करने से पहले दस्तावेज़ अपलोड करें।',
  'Loading your document…': 'आपका दस्तावेज़ लोड हो रहा है…',
  'This file could not be opened. Try another PDF, PNG, or JPG.':
    'यह फ़ाइल नहीं खोली जा सकी। कोई अन्य PDF, PNG या JPG आज़माएँ।',
  'Unable to initialize the document OCR worker.': 'दस्तावेज़ OCR वर्कर शुरू नहीं किया जा सका।',
  'Unable to load the selected document.': 'चुना गया दस्तावेज़ लोड नहीं हो सका।',
  'Unable to stop the document OCR worker.': 'दस्तावेज़ OCR वर्कर रोका नहीं जा सका।',
  'Unable to show the install prompt.': 'इंस्टॉल प्रॉम्प्ट नहीं दिखाया जा सका।',
  'You are using the Bypass desktop app. It runs fully on this device and works offline.':
    'आप Bypass डेस्कटॉप ऐप इस्तेमाल कर रहे हैं। यह पूरी तरह इसी डिवाइस पर चलता है और ऑफ़लाइन काम करता है।',
  'No files selected yet': 'अभी कोई फ़ाइल नहीं चुनी गई',
  'Batch is limited to 30 files at a time.': 'एक बार में बैच में अधिकतम 30 फ़ाइलें हैं।',
  'Batch complete — check your downloads.': 'बैच पूरा — अपने डाउनलोड देखें।',
  'Batch processing failed.': 'बैच प्रोसेसिंग विफल रही।',
  'Process & download': 'प्रोसेस करें और डाउनलोड करें',
  'Preparing page range': 'पेज रेंज तैयार की जा रही है',
  'The selected pages could not be exported. Please try again.':
    'चुने गए पेज एक्सपोर्ट नहीं हो सके। फिर से प्रयास करें।',
  'Export libraries could not load. Reload the app and try again.':
    'एक्सपोर्ट लाइब्रेरी लोड नहीं हो सकीं। ऐप रीलोड करके फिर से प्रयास करें।',
  'Native share check failed; downloading instead.':
    'नेटिव शेयर जाँच विफल; इसके बजाय डाउनलोड किया जा रहा है।',
  'Native share failed; downloading instead.':
    'नेटिव शेयर विफल; इसके बजाय डाउनलोड किया जा रहा है।',
  'PDF metadata could not be cleaned; keeping the original export.':
    'PDF मेटाडेटा साफ़ नहीं हो सका; मूल एक्सपोर्ट रखा जा रहा है।',
  'Printing failed in the desktop app.': 'डेस्कटॉप ऐप में प्रिंटिंग विफल रही।',
  'Printing failed.': 'प्रिंटिंग विफल रही।',
  'Sharing failed — the PDF was downloaded instead.':
    'शेयरिंग विफल — इसके बजाय PDF डाउनलोड हो गई।',
  'Sharing is not supported here — the PDF was downloaded instead.':
    'यहाँ शेयरिंग समर्थित नहीं है — इसके बजाय PDF डाउनलोड हो गई।',
  'Unicode font unavailable for searchable PDF.':
    'सर्च करने योग्य PDF के लिए Unicode फ़ॉन्ट उपलब्ध नहीं है।',
  'Assembling PDF…': 'PDF जोड़ी जा रही है…',
  'Finishing ZIP…': 'ZIP पूरा किया जा रहा है…',
  'Annotated document': 'एनोटेट किया गया दस्तावेज़',
  portrait: 'पोर्ट्रेट',
  landscape: 'लैंडस्केप',
  'Click a word to match its size and position. Smart fields can scan pages for invoice data.':
    'आकार और स्थिति मिलाने के लिए किसी शब्द पर क्लिक करें। स्मार्ट फ़ील्ड पेजों में इनवॉइस डेटा खोज सकती हैं।',
  'No embedded text in this PDF — switched to OCR':
    'इस PDF में एम्बेडेड टेक्स्ट नहीं है — OCR पर स्विच किया गया',
  'Could not place an annotation at that location. Please try again.':
    'उस जगह एनोटेशन नहीं रखा जा सका। फिर से प्रयास करें।',
  'Unable to identify the word at the document click.':
    'दस्तावेज़ क्लिक पर शब्द पहचाना नहीं जा सका।',
  'Unable to map the document click to the annotation canvas.':
    'दस्तावेज़ क्लिक को एनोटेशन कैनवास पर मैप नहीं किया जा सका।',
  'Unable to add a form field overlay.': 'फ़ॉर्म फ़ील्ड ओवरले नहीं जोड़ा जा सका।',
  'PDF form field detection failed.': 'PDF फ़ॉर्म फ़ील्ड पहचान विफल रही।',
  'The image could not be generated.': 'इमेज नहीं बनाई जा सकी।',
  'Unable to restore history snapshot.': 'इतिहास स्नैपशॉट पुनर्स्थापित नहीं हो सका।',
  'Unable to snapshot the document for history.': 'इतिहास के लिए दस्तावेज़ स्नैपशॉट नहीं लिया जा सका।',
  'Unable to duplicate object.': 'ऑब्जेक्ट डुप्लिकेट नहीं हो सका।',
  'Unable to paste object.': 'ऑब्जेक्ट पेस्ट नहीं हो सका।',
  'Unable to restore a document object.': 'दस्तावेज़ ऑब्जेक्ट पुनर्स्थापित नहीं हो सका।',
  'Unable to copy an object to the duplicated page.':
    'डुप्लिकेट पेज पर ऑब्जेक्ट कॉपी नहीं हो सका।',
  'Unable to snapshot a page for saving.': 'सेव करने के लिए पेज स्नैपशॉट नहीं लिया जा सका।',
  'Unable to draw page thumbnail.': 'पेज थंबनेल नहीं बनाया जा सका।',
  'Unable to merge the selected file.': 'चुनी गई फ़ाइल मर्ज नहीं हो सकी।',
  'Custom OCR pack download failed.': 'कस्टम OCR पैक डाउनलोड विफल रहा।',
  'OCR pack download failed.': 'OCR पैक डाउनलोड विफल रहा।',
  'Unable to list OCR packs.': 'OCR पैक की सूची नहीं बनाई जा सकी।',
  'No invoice fields were detected. You can still add text annotations manually.':
    'कोई इनवॉइस फ़ील्ड नहीं मिली। आप फिर भी टेक्स्ट एनोटेशन हाथ से जोड़ सकते हैं।',
  'Smart field detection failed.': 'स्मार्ट फ़ील्ड पहचान विफल रही।',
  'Could not open project storage.': 'प्रोजेक्ट स्टोरेज नहीं खुल सका।',
  'IndexedDB is not available in this browser.': 'इस ब्राउज़र में IndexedDB उपलब्ध नहीं है।',
  'Project storage failed.': 'प्रोजेक्ट स्टोरेज विफल रहा।',
  'Project storage is blocked by another tab.': 'प्रोजेक्ट स्टोरेज दूसरे टैब द्वारा ब्लॉक है।',
  'Project storage was aborted.': 'प्रोजेक्ट स्टोरेज निरस्त हो गया।',
  'Unable to autosave project.': 'प्रोजेक्ट ऑटोसेव नहीं हो सका।',
  'Unable to build project thumbnail.': 'प्रोजेक्ट थंबनेल नहीं बनाया जा सका।',
  'Unable to delete project.': 'प्रोजेक्ट हटाया नहीं जा सका।',
  'Unable to export project file.': 'प्रोजेक्ट फ़ाइल एक्सपोर्ट नहीं हो सकी।',
  'Unable to open project file.': 'प्रोजेक्ट फ़ाइल नहीं खुल सकी।',
  'Unable to open project.': 'प्रोजेक्ट नहीं खुल सका।',
  'Unable to read saved projects.': 'सेव किए गए प्रोजेक्ट पढ़े नहीं जा सके।',
  // Action names (history tooltips/toasts and undo labels)
  'add text': 'टेक्स्ट जोड़ना',
  'edit text': 'टेक्स्ट बदलना',
  'text edit': 'टेक्स्ट संपादन',
  'word match': 'शब्द मिलान',
  'font size': 'फ़ॉन्ट आकार',
  'border color': 'बॉर्डर रंग',
  'shape color': 'आकृति रंग',
  'stroke width': 'स्ट्रोक चौड़ाई',
  'add shape': 'आकृति जोड़ना',
  'smart fields': 'स्मार्ट फ़ील्ड',
  'page edit': 'पेज संपादन',
  'Add Shape': 'आकृति जोड़ें',
  'Add Text': 'टेक्स्ट जोड़ें',
  'Border Color': 'बॉर्डर रंग',
  'Clean Up': 'सफ़ाई',
  'Font Change': 'फ़ॉन्ट बदलाव',
  'Font Size': 'फ़ॉन्ट आकार',
  'Import Project': 'प्रोजेक्ट आयात करें',
  'Insert Smart Fields': 'स्मार्ट फ़ील्ड जोड़ें',
  'Match Word': 'शब्द मिलान',
  'Shape Color': 'आकृति रंग',
  'Stroke Width': 'स्ट्रोक चौड़ाई',
  'Text Color': 'टेक्स्ट रंग',
  'Text Direction': 'टेक्स्ट दिशा',
  'Text Edit': 'टेक्स्ट संपादन',
  // Tool and shape labels
  Rectangle: 'आयत',
  Circle: 'वृत्त',
  Arrow: 'तीर',
  'Check mark': 'चेक मार्क',
  Highlight: 'हाइलाइट',
  Whiteout: 'व्हाइटआउट',
  Redaction: 'रिडैक्शन',
  Stamp: 'स्टैम्प',
  Image: 'इमेज',
  Object: 'ऑब्जेक्ट',
  'Text: (empty)': 'टेक्स्ट: (खाली)',
  'cached offline': 'कैश में ऑफ़लाइन',
  'downloads once': 'एक बार डाउनलोड',
  // Auth and account messages
  'Malformed ID token.': 'ID टोकन विकृत है।',
  'Failed to load Google Identity Services.': 'Google Identity Services लोड नहीं हो सकी।',
  'Google Identity Services did not initialize.': 'Google Identity Services शुरू नहीं हुई।',
  'Google sign-in could not be displayed. Check your connection and try again, or use demo mode.':
    'Google साइन-इन दिखाया नहीं जा सका। कनेक्शन जाँचकर फिर से प्रयास करें, या डेमो मोड इस्तेमाल करें।',
  'Google sign-in could not load.': 'Google साइन-इन लोड नहीं हो सका।',
  'Google sign-in could not load. Check your connection and try again, or use demo mode.':
    'Google साइन-इन लोड नहीं हो सका। कनेक्शन जाँचकर फिर से प्रयास करें, या डेमो मोड इस्तेमाल करें।',
  'Native Google sign-in failed.': 'नेटिव Google साइन-इन विफल रहा।',
  'Native Google sign-out failed.': 'नेटिव Google साइन-आउट विफल रहा।',
  'Unable to clear the saved profile.': 'सेव किया गया प्रोफ़ाइल साफ़ नहीं हो सका।',
  'Unable to initialize native Google sign-in.': 'नेटिव Google साइन-इन शुरू नहीं हो सका।',
  'Unable to persist demo mode.': 'डेमो मोड सेव नहीं हो सका।',
  'Unable to persist the signed-in profile.': 'साइन-इन किया गया प्रोफ़ाइल सेव नहीं हो सका।',
  'Unable to read the Google profile from the returned credential.':
    'लौटाए गए क्रेडेंशियल से Google प्रोफ़ाइल पढ़ी नहीं जा सकी।',
  'Unable to render Google sign-in.': 'Google साइन-इन प्रदर्शित नहीं हो सका।',
  'Unable to restore the saved session.': 'सेव किया गया सत्र पुनर्स्थापित नहीं हो सका।',
  'Add your Google Web client ID in js/config.js to enable Google sign-in.':
    'Google साइन-इन चालू करने के लिए js/config.js में अपनी Google Web क्लाइंट ID जोड़ें।',
  'Add your Google Web client ID in js/config.js to enable native sign-in.':
    'नेटिव साइन-इन चालू करने के लिए js/config.js में अपनी Google Web क्लाइंट ID जोड़ें।',
  'Native iOS sign-in needs a free iOS OAuth client. Set IOS_GOOGLE_CLIENT_ID in js/config.js and its URL scheme in Info.plist, or open the site in Safari and choose Add to Home Screen.':
    'नेटिव iOS साइन-इन के लिए मुफ़्त iOS OAuth क्लाइंट चाहिए। js/config.js में IOS_GOOGLE_CLIENT_ID और Info.plist में उसका URL स्कीम सेट करें, या साइट को Safari में खोलकर होम स्क्रीन में जोड़ें चुनें।',
  'Untitled document — Bypass Studio': 'शीर्षकहीन दस्तावेज़ — Bypass Studio',
  ', choose': ', चुनें',
  Edit: 'संपादित करें',
  Move: 'खिसकाएँ',
  Insert: 'जोड़ें',
  Resize: 'आकार बदलें',
  Background: 'पृष्ठभूमि',
  Border: 'बॉर्डर',
  'Edit Text': 'टेक्स्ट बदलें',
  'Page Edit': 'पेज संपादन',
  Letter: 'लेटर',
});

// Fourth expansion mirror (ar).
Object.assign(DICT.ar, {
  'Document filename': 'اسم ملف المستند',
  'Click to rename document': 'انقر لإعادة تسمية المستند',
  'Document annotation': 'تعليق المستند',
  'Drag to move annotation': 'اسحب لتحريك التعليق',
  'Delete annotation': 'حذف التعليق',
  'Drag to move': 'اسحب للتحريك',
  'Drag to move object': 'اسحب لتحريك الكائن',
  'Delete object': 'حذف الكائن',
  'Drag to resize': 'اسحب لتغيير الحجم',
  'Resize object': 'تغيير حجم الكائن',
  'Select and scroll to object': 'تحديد الكائن والتمرير إليه',
  'Edit / rename text': 'تعديل / إعادة تسمية النص',
  'Edit or rename text annotation': 'تعديل تعليق النص أو إعادة تسميته',
  'Restored document page': 'صفحة مستند مستعادة',
  'Signature image': 'صورة التوقيع',
  Signature: 'توقيع',
  'Upload a document before exporting.': 'ارفع مستنداً قبل التصدير.',
  'Loading your document…': 'جارٍ تحميل مستندك…',
  'This file could not be opened. Try another PDF, PNG, or JPG.':
    'تعذّر فتح هذا الملف. جرّب ملف PDF أو PNG أو JPG آخر.',
  'Unable to initialize the document OCR worker.': 'تعذّر تهيئة عامل OCR للمستند.',
  'Unable to load the selected document.': 'تعذّر تحميل المستند المحدد.',
  'Unable to stop the document OCR worker.': 'تعذّر إيقاف عامل OCR للمستند.',
  'Unable to show the install prompt.': 'تعذّر عرض مطالبة التثبيت.',
  'You are using the Bypass desktop app. It runs fully on this device and works offline.':
    'أنت تستخدم تطبيق Bypass لسطح المكتب. يعمل بالكامل على هذا الجهاز ودون اتصال.',
  'No files selected yet': 'لم يتم تحديد أي ملفات بعد',
  'Batch is limited to 30 files at a time.': 'يقتصر الدفعة على 30 ملفاً في المرة.',
  'Batch complete — check your downloads.': 'اكتملت الدفعة — تحقق من التنزيلات.',
  'Batch processing failed.': 'فشلت معالجة الدفعة.',
  'Process & download': 'معالجة وتنزيل',
  'Preparing page range': 'جارٍ تجهيز نطاق الصفحات',
  'The selected pages could not be exported. Please try again.':
    'تعذّر تصدير الصفحات المحددة. حاول مجدداً.',
  'Export libraries could not load. Reload the app and try again.':
    'تعذّر تحميل مكتبات التصدير. أعد تحميل التطبيق وحاول مجدداً.',
  'Native share check failed; downloading instead.':
    'فشل فحص المشاركة الأصلية؛ يتم التنزيل بدلاً من ذلك.',
  'Native share failed; downloading instead.':
    'فشلت المشاركة الأصلية؛ يتم التنزيل بدلاً من ذلك.',
  'PDF metadata could not be cleaned; keeping the original export.':
    'تعذّر تنظيف بيانات PDF الوصفية؛ يتم الاحتفاظ بالتصدير الأصلي.',
  'Printing failed in the desktop app.': 'فشلت الطباعة في تطبيق سطح المكتب.',
  'Printing failed.': 'فشلت الطباعة.',
  'Sharing failed — the PDF was downloaded instead.':
    'فشلت المشاركة — تم تنزيل PDF بدلاً من ذلك.',
  'Sharing is not supported here — the PDF was downloaded instead.':
    'المشاركة غير مدعومة هنا — تم تنزيل PDF بدلاً من ذلك.',
  'Unicode font unavailable for searchable PDF.':
    'خط Unicode غير متاح لملف PDF القابل للبحث.',
  'Assembling PDF…': 'جارٍ تجميع PDF…',
  'Finishing ZIP…': 'جارٍ إنهاء ZIP…',
  'Annotated document': 'مستند مُعلَّق عليه',
  portrait: 'عمودي',
  landscape: 'أفقي',
  'Click a word to match its size and position. Smart fields can scan pages for invoice data.':
    'انقر على كلمة لمطابقة حجمها وموضعها. يمكن للحقول الذكية فحص الصفحات بحثاً عن بيانات الفاتورة.',
  'No embedded text in this PDF — switched to OCR':
    'لا يوجد نص مضمّن في ملف PDF هذا — تم التحويل إلى OCR',
  'Could not place an annotation at that location. Please try again.':
    'تعذّر وضع تعليق في ذلك الموضع. حاول مجدداً.',
  'Unable to identify the word at the document click.':
    'تعذّر التعرّف على الكلمة عند النقر على المستند.',
  'Unable to map the document click to the annotation canvas.':
    'تعذّر ربط النقر على المستند بلوحة التعليقات.',
  'Unable to add a form field overlay.': 'تعذّر إضافة تراكب حقل النموذج.',
  'PDF form field detection failed.': 'فشل اكتشاف حقول نموذج PDF.',
  'The image could not be generated.': 'تعذّر إنشاء الصورة.',
  'Unable to restore history snapshot.': 'تعذّرت استعادة لقطة السجل.',
  'Unable to snapshot the document for history.': 'تعذّر أخذ لقطة للمستند للسجل.',
  'Unable to duplicate object.': 'تعذّر تكرار الكائن.',
  'Unable to paste object.': 'تعذّر لصق الكائن.',
  'Unable to restore a document object.': 'تعذّرت استعادة كائن من المستند.',
  'Unable to copy an object to the duplicated page.':
    'تعذّر نسخ كائن إلى الصفحة المكررة.',
  'Unable to snapshot a page for saving.': 'تعذّر أخذ لقطة للصفحة للحفظ.',
  'Unable to draw page thumbnail.': 'تعذّر رسم مصغّرة الصفحة.',
  'Unable to merge the selected file.': 'تعذّر دمج الملف المحدد.',
  'Custom OCR pack download failed.': 'فشل تنزيل حزمة OCR المخصصة.',
  'OCR pack download failed.': 'فشل تنزيل حزمة OCR.',
  'Unable to list OCR packs.': 'تعذّر إدراج حزم OCR.',
  'No invoice fields were detected. You can still add text annotations manually.':
    'لم يتم اكتشاف أي حقول فاتورة. لا يزال بإمكانك إضافة تعليقات نصية يدوياً.',
  'Smart field detection failed.': 'فشل اكتشاف الحقول الذكية.',
  'Could not open project storage.': 'تعذّر فتح مساحة تخزين المشاريع.',
  'IndexedDB is not available in this browser.': 'IndexedDB غير متاح في هذا المتصفح.',
  'Project storage failed.': 'فشلت مساحة تخزين المشاريع.',
  'Project storage is blocked by another tab.': 'مساحة تخزين المشاريع محظورة بواسطة تبويب آخر.',
  'Project storage was aborted.': 'تم إحباط مساحة تخزين المشاريع.',
  'Unable to autosave project.': 'تعذّر الحفظ التلقائي للمشروع.',
  'Unable to build project thumbnail.': 'تعذّر إنشاء مصغّرة المشروع.',
  'Unable to delete project.': 'تعذّر حذف المشروع.',
  'Unable to export project file.': 'تعذّر تصدير ملف المشروع.',
  'Unable to open project file.': 'تعذّر فتح ملف المشروع.',
  'Unable to open project.': 'تعذّر فتح المشروع.',
  'Unable to read saved projects.': 'تعذّر قراءة المشاريع المحفوظة.',
  'add text': 'إضافة نص',
  'edit text': 'تعديل النص',
  'text edit': 'تحرير النص',
  'word match': 'مطابقة كلمة',
  'font size': 'حجم الخط',
  'border color': 'لون الحد',
  'shape color': 'لون الشكل',
  'stroke width': 'عرض الخط',
  'add shape': 'إضافة شكل',
  'smart fields': 'الحقول الذكية',
  'page edit': 'تعديل الصفحة',
  'Add Shape': 'إضافة شكل',
  'Add Text': 'إضافة نص',
  'Border Color': 'لون الحد',
  'Clean Up': 'تنظيف',
  'Font Change': 'تغيير الخط',
  'Font Size': 'حجم الخط',
  'Import Project': 'استيراد مشروع',
  'Insert Smart Fields': 'إدراج الحقول الذكية',
  'Match Word': 'مطابقة كلمة',
  'Shape Color': 'لون الشكل',
  'Stroke Width': 'عرض الخط',
  'Text Color': 'لون النص',
  'Text Direction': 'اتجاه النص',
  'Text Edit': 'تحرير النص',
  Rectangle: 'مستطيل',
  Circle: 'دائرة',
  Arrow: 'سهم',
  'Check mark': 'علامة صح',
  Highlight: 'تظليل',
  Whiteout: 'تغطية بيضاء',
  Redaction: 'طمس',
  Stamp: 'ختم',
  Image: 'صورة',
  Object: 'كائن',
  'Text: (empty)': 'النص: (فارغ)',
  'cached offline': 'محفوظة دون اتصال',
  'downloads once': 'تنزيل لمرة واحدة',
  'Malformed ID token.': 'رمز ID غير صالح.',
  'Failed to load Google Identity Services.': 'تعذّر تحميل Google Identity Services.',
  'Google Identity Services did not initialize.': 'لم تتم تهيئة Google Identity Services.',
  'Google sign-in could not be displayed. Check your connection and try again, or use demo mode.':
    'تعذّر عرض تسجيل الدخول عبر Google. تحقق من اتصالك وحاول مجدداً، أو استخدم وضع العرض التجريبي.',
  'Google sign-in could not load.': 'تعذّر تحميل تسجيل الدخول عبر Google.',
  'Google sign-in could not load. Check your connection and try again, or use demo mode.':
    'تعذّر تحميل تسجيل الدخول عبر Google. تحقق من اتصالك وحاول مجدداً، أو استخدم وضع العرض التجريبي.',
  'Native Google sign-in failed.': 'فشل تسجيل الدخول الأصلي عبر Google.',
  'Native Google sign-out failed.': 'فشل تسجيل الخروج الأصلي عبر Google.',
  'Unable to clear the saved profile.': 'تعذّر مسح الملف الشخصي المحفوظ.',
  'Unable to initialize native Google sign-in.': 'تعذّر تهيئة تسجيل الدخول الأصلي عبر Google.',
  'Unable to persist demo mode.': 'تعذّر حفظ وضع العرض التجريبي.',
  'Unable to persist the signed-in profile.': 'تعذّر حفظ الملف الشخصي المسجّل.',
  'Unable to read the Google profile from the returned credential.':
    'تعذّرت قراءة ملف Google الشخصي من بيانات الاعتماد المُرجعة.',
  'Unable to render Google sign-in.': 'تعذّر عرض تسجيل الدخول عبر Google.',
  'Unable to restore the saved session.': 'تعذّرت استعادة الجلسة المحفوظة.',
  'Add your Google Web client ID in js/config.js to enable Google sign-in.':
    'أضف معرّف عميل Google Web الخاص بك في js/config.js لتمكين تسجيل الدخول عبر Google.',
  'Add your Google Web client ID in js/config.js to enable native sign-in.':
    'أضف معرّف عميل Google Web الخاص بك في js/config.js لتمكين تسجيل الدخول الأصلي.',
  'Native iOS sign-in needs a free iOS OAuth client. Set IOS_GOOGLE_CLIENT_ID in js/config.js and its URL scheme in Info.plist, or open the site in Safari and choose Add to Home Screen.':
    'يحتاج تسجيل الدخول الأصلي على iOS إلى عميل iOS OAuth مجاني. عيّن IOS_GOOGLE_CLIENT_ID في js/config.js ومخطط عنوان URL الخاص به في Info.plist، أو افتح الموقع في Safari واختر إضافة إلى الشاشة الرئيسية.',
  'Untitled document — Bypass Studio': 'مستند بدون عنوان — Bypass Studio',
  ', choose': '، اختر',
  Edit: 'تعديل',
  Move: 'نقل',
  Insert: 'إدراج',
  Resize: 'تغيير الحجم',
  Background: 'الخلفية',
  Border: 'الحد',
  'Edit Text': 'تعديل النص',
  'Page Edit': 'تعديل الصفحة',
  Letter: 'ليتر',
});

// Dynamic strings: regex + language templates. $1..$n refer to capture groups.
// A template may also be a function (match, lang) for lookups inside a group.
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
