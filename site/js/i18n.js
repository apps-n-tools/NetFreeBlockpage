export const LANGS = {
  he: { dir: 'rtl' },
  en: { dir: 'ltr' }
};

export const STRINGS = {
  he: {
    pageTitle: 'דף חסימה מותאם אישית לנטפרי',
    importHeading: 'עריכת דף קיים',
    importHelp: 'הדביקו את הערך מהגדרות נטפרי או את קישור דף החסימה, וההגדרות ייטענו לטופס.',
    importButton: 'טעינה',
    importOk: 'ההגדרות נטענו. ערכו ושמרו את הערך החדש בנטפרי.',
    importError: 'לא נמצאו הגדרות בטקסט הזה. יש להדביק את הערך מנטפרי או את קישור דף החסימה.',
    intro: 'בחרו סגנון, התאימו את התוכן, והגדירו את הקישור כדף החסימה שלכם בנטפרי.',
    language: 'שפה',
    styleHeading: 'סגנון',
    'style.clean': 'נקי',
    'style.dark': 'כהה',
    'style.card': 'כרטיס',
    'style.gradient': 'צבעוני',
    'style.office': 'משרדי',
    contentHeading: 'תוכן',
    titleLabel: 'כותרת',
    msgLabel: 'הודעה',
    logoLabel: 'קישור לתמונת לוגו (https)',
    logoHelp: 'התמונה צריכה להיות מאתר שפתוח בנטפרי.',
    logoUploadIntro: 'אין לכם קישור לתמונה?',
    logoUploadLink: 'העלו אותה ל־imgbb.com',
    logoUploadTip: '(חינם, ללא הרשמה) והעתיקו את הקישור הישיר ("Direct link").',
    errLogoPage: 'זה קישור לדף התמונה. העתיקו במקומו את הקישור הישיר ("Direct link").',
    contactLabel: 'פרטי יצירת קשר (רשות)',
    contactPlaceholder: 'לבקשת פתיחה: admin@example.com',
    contactHelp: 'מוצג כטקסט. נטפרי לא מאפשרת קישורים בדף החסימה.',
    dirLabel: 'כיוון הטקסט בדף החסימה',
    dirRtl: 'מימין לשמאל (עברית)',
    dirLtr: 'משמאל לימין (אנגלית)',
    colorsHeading: 'צבעים',
    colorBg: 'רקע',
    colorFg: 'טקסט',
    colorAc: 'הדגשה',
    colorsReset: 'חזרה לצבעי הסגנון',
    advancedHeading: 'מתקדם: CSS מותאם אישית',
    cssHelp: 'מוחל מעל הסגנון שנבחר. אין להשתמש ב־@import. שימו לב: לוגו נטפרי מוצג בפינה השמאלית העליונה.',
    cssTargetsHelp: 'לחצו על רכיב כדי להוסיף לו כלל, או לסמן את הכלל הקיים שלו. הצבעים שבחרתם זמינים גם כמשתנים:',
    'cssTarget.body': 'כל הדף',
    'cssTarget..content': 'אזור התוכן',
    'cssTarget..logo': 'לוגו',
    'cssTarget..title': 'כותרת',
    'cssTarget..msg': 'הודעה',
    'cssTarget..contact': 'פרטי קשר',
    'cssTarget..bar': 'פס עליון (משרדי)',
    previewHeading: 'תצוגה מקדימה',
    linkHeading: 'הגדרה בנטפרי',
    step1: 'העתיקו את הערך הזה:',
    copy: 'העתקה',
    copied: 'הועתק',
    step2: 'בנטפרי, היכנסו להגדרות הסינון האישיות ← "הגדרות מתקדמות", והדביקו אותו בשדה דף החסימה המותאם.',
    step3: 'באותן הגדרות, פתחו את הכתובת הזו (נטפרי מציגה רק דפים פתוחים):',
    wikiLink: 'הסבר בוויקי של נטפרי',
    linkLength: 'אורך הערך: {n} תווים',
    errTitle: 'עד 80 תווים',
    errMsg: 'עד 300 תווים',
    errLogo: 'יש להזין קישור לתמונה שמתחיל ב־https://',
    errContact: 'עד 120 תווים',
    errCss: 'עד 3000 תווים',
    disclaimer: 'אתר זה אינו שייך לנטפרי והוא יוזמה פרטית.'
  },
  en: {
    pageTitle: 'NetFree Custom Block Page',
    importHeading: 'Edit an existing page',
    importHelp: 'Paste the value from your NetFree settings or the block page link to load its settings into the form.',
    importButton: 'Load',
    importOk: 'Settings loaded. Edit them, then save the new value in NetFree.',
    importError: 'No settings found in this text. Paste the value from NetFree or the block page link.',
    intro: 'Pick a style, customize the content, and set the link as your NetFree block page.',
    language: 'Language',
    styleHeading: 'Style',
    'style.clean': 'Clean',
    'style.dark': 'Dark',
    'style.card': 'Card',
    'style.gradient': 'Gradient',
    'style.office': 'Office',
    contentHeading: 'Content',
    titleLabel: 'Title',
    msgLabel: 'Message',
    logoLabel: 'Logo image URL (https)',
    logoHelp: 'The image must come from a site that is open in NetFree.',
    logoUploadIntro: 'No image link?',
    logoUploadLink: 'Upload it to imgbb.com',
    logoUploadTip: '(free, no sign-up) and copy the "Direct link" that starts with https://i.ibb.co/.',
    errLogoPage: 'This is the image page link. Copy the "Direct link" instead (it starts with https://i.ibb.co/).',
    contactLabel: 'Contact details (optional)',
    contactPlaceholder: 'To request access: admin@example.com',
    contactHelp: 'Shown as text. NetFree does not allow links on the block page.',
    dirLabel: 'Block page text direction',
    dirRtl: 'Right to left (Hebrew)',
    dirLtr: 'Left to right (English)',
    colorsHeading: 'Colors',
    colorBg: 'Background',
    colorFg: 'Text',
    colorAc: 'Accent',
    colorsReset: 'Reset to style colors',
    advancedHeading: 'Advanced: custom CSS',
    cssHelp: 'Applied on top of the chosen style. @import is not allowed. Note: the NetFree logo covers the top-left corner.',
    cssTargetsHelp: 'Click an element to add a rule for it, or to highlight its existing rule. Your colors are also available as variables:',
    'cssTarget.body': 'Whole page',
    'cssTarget..content': 'Content area',
    'cssTarget..logo': 'Logo',
    'cssTarget..title': 'Title',
    'cssTarget..msg': 'Message',
    'cssTarget..contact': 'Contact details',
    'cssTarget..bar': 'Top bar (Office)',
    previewHeading: 'Preview',
    linkHeading: 'Set it up in NetFree',
    step1: 'Copy this value:',
    copy: 'Copy',
    copied: 'Copied',
    step2: 'In NetFree, open your personal filter settings → "Advanced settings" and paste it into the custom block page field.',
    step3: 'In the same settings, open this address (NetFree only shows pages that are open):',
    wikiLink: 'Explanation on the NetFree wiki',
    linkLength: 'Value length: {n} characters',
    errTitle: 'Up to 80 characters',
    errMsg: 'Up to 300 characters',
    errLogo: 'Enter an image link starting with https://',
    errContact: 'Up to 120 characters',
    errCss: 'Up to 3000 characters',
    disclaimer: 'This website is not affiliated with NetFree and is a private initiative.'
  }
};

export function pickLang(saved, browserLang) {
  if (Object.hasOwn(LANGS, saved)) return saved;
  const code = typeof browserLang === 'string' ? browserLang.slice(0, 2).toLowerCase() : '';
  return code === 'he' || code === 'iw' ? 'he' : 'en';
}

export function t(lang, key, vars = {}) {
  let s = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  for (const [name, value] of Object.entries(vars)) s = s.replace(`{${name}}`, String(value));
  return s;
}

// Fills [data-i18n] text and [data-i18n-placeholder] placeholders under root.
export function applyStrings(root, lang) {
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(lang, el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) el.placeholder = t(lang, el.dataset.i18nPlaceholder);
}
