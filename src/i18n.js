/** UI strings by language. English is the fallback. */
const I18N_MESSAGES = {
    en: {
        menuTitle: 'URL Export',
        menuExport: 'Export labeled messages',
    },
    ja: {
        menuTitle: 'URL抽出',
        menuExport: 'ラベル付きメールから抽出する',
    },
};

/**
 * Returns the UI string for the current user's language.
 * Looks up the full locale (e.g. "zh-CN") first, then the base language
 * (e.g. "zh"), and falls back to English.
 *
 * @param {string} key
 * @return {string}
 */
function t_(key) {
    const locale = Session.getActiveUserLocale().replace('_', '-');
    const base = locale.split('-')[0];
    const dict = I18N_MESSAGES[locale] || I18N_MESSAGES[base] || I18N_MESSAGES.en;
    return dict[key] !== undefined ? dict[key] : I18N_MESSAGES.en[key];
}
