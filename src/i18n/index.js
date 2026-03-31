/**
 * i18n module — aggregates all locale definitions and exposes helpers.
 *
 * Each locale file exports a default object conforming to the `Locale` shape.
 * This index re-exports them as a keyed map and provides the `t()` helper used
 * by the Vue app.
 *
 * @typedef {Object} BandRoles
 * @property {string} digit1
 * @property {string} digit2
 * @property {string} digit3
 * @property {string} multiplier
 * @property {string} tolerance
 * @property {string} tempCoeff
 *
 * @typedef {Object} Locale
 * @property {string} lang
 * @property {string} flag
 * @property {string} name
 * @property {string} title
 * @property {string} subtitle
 * @property {string} bandsLabel
 * @property {string} valueLabel
 * @property {string} resetButton
 * @property {string} inverseCalculatorTitle
 * @property {string} inverseCalculatorSubtitle
 * @property {string} enterValue
 * @property {string} calculateButton
 * @property {string} clearButton
 * @property {string} toleranceLabel
 * @property {string} pleaseEnterValidValue
 * @property {string} noResults
 * @property {string} resultFor
 * @property {string} ohmsUnit
 * @property {string} themeAuto
 * @property {string} themeLight
 * @property {string} themeDark
 * @property {BandRoles} bandRoles
 * @property {Object.<string,string>} colors
 */

import pt from './pt.js';
import en from './en.js';
import es from './es.js';
import de from './de.js';
import fr from './fr.js';
import it from './it.js';
import ja from './ja.js';
import zh from './zh.js';

/** @type {Object.<string, Locale>} */
export const locales = { pt, en, es, de, fr, it, ja, zh };

/** Ordered list of language codes for the UI selector */
export const LANGUAGE_ORDER = ['pt', 'en', 'es', 'de', 'fr', 'it', 'ja', 'zh'];

/** Default language code */
export const DEFAULT_LANG = 'pt';

/**
 * Returns a translation value for the given language and dot-notation key.
 * Falls back to the key itself if not found.
 *
 * @param {string} lang  Language code (e.g. 'pt')
 * @param {string} key   Dot-notation key (e.g. 'bandRoles.digit1' or 'title')
 * @returns {string}
 */
export function t(lang, key) {
  const locale = locales[lang] ?? locales[DEFAULT_LANG];
  const parts = key.split('.');
  let value = locale;
  for (const part of parts) {
    value = value?.[part];
    if (value === undefined) return key;
  }
  return typeof value === 'string' ? value : key;
}
