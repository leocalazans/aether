/**
 * AETHER Storybook i18n — English by default, pt-BR via toolbar.
 * Stories read context.globals.locale and pick copy with L().
 */
export const LOCALES = ['en', 'pt-BR'];
export const normalizeLocale = (locale) => (locale === 'pt-BR' ? 'pt-BR' : 'en');
/** L(globals, { en: 'Save', 'pt-BR': 'Salvar' }) */
export const L = (globals, copy) => copy[normalizeLocale(globals?.locale)] ?? copy.en;
export const t = (locale, copy) => copy[normalizeLocale(locale)] ?? copy.en;
