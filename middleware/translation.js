const strings = {
  pages: {
    homepage: {
      headers: {
        pageTitle: {
          en: 'NetFree Custom Blockpage',
          he: 'דף חסימה מותאם אישית'
        },
        pageHeader: {
          en: 'NetFree Custom Blockpage',
          he: 'דף חסימה מותאם אישית בנטפרי'
        }
      },
      blockForm: {
        blockTitleLabel: { en: 'Title', he: 'כותרת' },
        blockTitlePlaceholder: {
          en: 'Enter block page title',
          he: 'הזן את כותרת דף החסימה'
        },
        blockSubtitleLabel: { en: 'Subtitle', he: 'כתוביות' },
        blockSubtitlePlaceholder: {
          en: 'Enter block page subtitle',
          he: 'הזן את כתוביות דף החסימה'
        },
        blockEmailLabel: {
          en: 'Email for notifications',
          he: 'אימייל לקבלת התראות'
        },
        blockEmailPlaceholder: {
          en: 'Enter notification email address',
          he: 'הזן כתובת אימייל'
        },
        blockLogoLabel: {
          en: 'Logo URL',
          he: 'גתובת תמונה של לוגו'
        },
        blockLogoPlaceholder: {
          en: 'Enter image URL',
          he: 'הזן כתובת תמונה'
        },
        blockCssLabel: { en: 'Custom CSS', he: 'CSS מותאם אישית' },
        blockSubmit: { en: 'Generate Blockpage', he: 'צור דף חסימה' }
      },
      linkDisplay: {
        linkCopyButton: { en: 'Copy link', he: 'העתק קישור' },
        linkCopiedButton: { en: 'Link copied', he: 'קישור הועתק' }
      },
      footer: {
        disclaimer: {
          en: 'This website is not connected to NetFree in any way and is a private initiative',
          he: 'אתר זה אינו שייך לנטפרי והוא יוזמה פרטית'
        },
        language: { en: 'Language', he: 'שפה' }
      }
    }
  },
  links: {
    linkCreation: {
      errors: {
        invalidTitle: {
          en: 'Title is missing or invalid',
          he: 'כותרת חסר או לא תקין'
        },
        invalidSubtitle: {
          en: 'Subtitle is invalid',
          he: 'כתוביות חסר או לא תקין'
        },
        invalidLogoUrl: { en: 'Logo URL is invalid', he: 'כתובת לוגו לא תקין' },
        invalidEmailAddress: {
          en: 'Email address is invalid',
          he: 'כתובת אימייל לא תקין'
        }
      }
    }
  }
};

const defaultLang = 'en';

function setLang(lang) {
  const supportedLanguages = {
    en: { name: 'English', short: 'En', direction: 'ltr' },
    he: { name: 'עברית', short: 'עב', direction: 'rtl' }
  };

  return supportedLanguages[lang] || supportedLanguages[defaultLang];
}

function getStrings(project, page, langCode) {
  const allStrings = strings[project][page];

  const filteredStrings = {};

  for (const section in allStrings) {
    filteredStrings[section] = {};

    for (const string in allStrings[section]) {
      filteredStrings[section][string] =
        allStrings[section][string][langCode] ||
        allStrings[section][string][defaultLang];
    }
  }

  return filteredStrings;
}

module.exports = function (project, page) {
  return (req, res, next) => {
    const lang = setLang(req.headers['accept-language'].slice(0, 2));

    req.lang = lang;
    req.strings = getStrings(project, page, lang);

    next();
  };
};
