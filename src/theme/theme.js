/**
 * Theme module — manages light / dark / auto color scheme.
 *
 * The resolved theme is applied as a class on <html>:
 *   • "dark"  → dark mode active
 *   • (none)  → light mode active
 *
 * Preference is persisted in localStorage under STORAGE_KEY.
 */

/** @typedef {'auto' | 'light' | 'dark'} ThemeMode */

const STORAGE_KEY = 'resistor-calc-theme';
const HTML_EL = document.documentElement;

/** Ordered cycle used by the toggle button */
export const THEME_CYCLE = /** @type {ThemeMode[]} */ (['auto', 'light', 'dark']);

/**
 * Reads the saved preference from localStorage.
 * Returns 'auto' if nothing is stored or the stored value is invalid.
 *
 * @returns {ThemeMode}
 */
export function loadTheme() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return THEME_CYCLE.includes(/** @type {ThemeMode} */ (stored)) ? stored : 'auto';
}

/**
 * Persists the theme preference to localStorage.
 *
 * @param {ThemeMode} mode
 */
export function saveTheme(mode) {
  localStorage.setItem(STORAGE_KEY, mode);
}

/**
 * Returns whether the OS/browser currently prefers dark.
 *
 * @returns {boolean}
 */
export function systemPrefersDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Applies the given theme mode to <html>, adding or removing the 'dark' class.
 *
 * @param {ThemeMode} mode
 */
export function applyTheme(mode) {
  const isDark = mode === 'dark' || (mode === 'auto' && systemPrefersDark());
  HTML_EL.classList.toggle('dark', isDark);
}

/**
 * Returns the next mode in the cycle: auto → light → dark → auto.
 *
 * @param {ThemeMode} current
 * @returns {ThemeMode}
 */
export function nextTheme(current) {
  const idx = THEME_CYCLE.indexOf(current);
  return THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
}

/**
 * Registers a MediaQuery listener so that 'auto' mode reacts to OS changes.
 * Returns a cleanup function that removes the listener.
 *
 * @param {() => void} onSystemChange  Called when the OS preference changes
 * @returns {() => void}               Cleanup / unsubscribe function
 */
export function watchSystemTheme(onSystemChange) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', onSystemChange);
  return () => mq.removeEventListener('change', onSystemChange);
}
