let selectedLang;
const langSelecter = document.querySelector('#language');

langSelecter.addEventListener('change', () => {
  setLang(langSelecter.value);
});

function getLang() {
  selectedLang = localStorage.getItem('lang');
  if (!selectedLang || !verifyLang(selectedLang)) {
    const browserLang = navigator.language.slice(0, 2);
    selectedLang = verifyLang(browserLang) ? browserLang : defaultLang;
    setLang(selectedLang);
  }
  return supportedLanguages.find(l => l.code === selectedLang);
}

const defaultLang = 'en';

function setLang(lang) {
  if (!verifyLang(lang)) throw new Error('Language not supported');

  localStorage.setItem('lang', lang);
  location.reload();
}

function verifyLang(lang) {
  const selectLang = supportedLanguages.find(l => l.code === lang);

  return selectLang !== undefined;
}

const supportedLanguages = [
  { name: 'English', short: 'En', code: 'en', direction: 'ltr' },
  { name: 'עברית', short: 'עב', code: 'he', direction: 'rtl' }
];

function setDirection(direction) {
  document.querySelector('body').style.setProperty('direction', direction);
}

function setLangStrings() {
  let lang = getLang();

  setDirection(lang.direction);

  fetch('./strings.json')
    .then(response => response.json())
    .then(strings => {
      const translateStrings = document.querySelectorAll('[translate]');
      translateStrings.forEach(e => {
        let element = e.outerHTML;
        const regexp = /{{([a-z.-]+)}}/gm;
        const result = [...element.matchAll(regexp)];
        result.forEach(r => {
          const translatable = r[0];
          const title = r[1];
          const string = strings
            .find(s => s.title === title)
            .strings.find(ls => ls.lang === lang.code).string;

          e.outerHTML = element.replace(translatable, string);
        });
      });
    });
}

function initLang() {
  setLangStrings();

  supportedLanguages.forEach(l => {
    const option = document.createElement('option');
    option.textContent = l.name;
    option.style.direction = l.direction;
    option.value = l.code;
    option.selected = l.code === selectedLang;
    langSelecter.appendChild(option);
  });
}

initLang();
