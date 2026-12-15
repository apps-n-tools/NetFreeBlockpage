// Starter styles. Every style uses the same markup; only CSS differs.
export const PRESETS = {
  clean: { colors: { bg: '#ffffff', fg: '#1f2937', ac: '#2563eb' } },
  dark: { colors: { bg: '#0f172a', fg: '#e2e8f0', ac: '#38bdf8' } },
  card: { colors: { bg: '#e8eef5', fg: '#1e293b', ac: '#0ea5e9' } },
  gradient: { colors: { bg: '#4f46e5', fg: '#ffffff', ac: '#db2777' } },
  office: { colors: { bg: '#f8fafc', fg: '#0f172a', ac: '#0f766e' } }
};

export const STYLE_IDS = Object.keys(PRESETS);
export const DEFAULT_STYLE = 'clean';
export const COLOR_KEYS = ['bg', 'fg', 'ac'];

export const DEFAULT_TEXT = {
  rtl: {
    title: 'האתר חסום',
    msg: 'הגישה לאתר זה נחסמה על ידי מסנן האינטרנט.'
  },
  ltr: {
    title: 'This site is blocked',
    msg: 'Access to this website has been blocked by the internet filter.'
  }
};
