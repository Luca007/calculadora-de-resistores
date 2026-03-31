/**
 * Resistor Calculator — Vue 3 application entry point.
 *
 * Imports all modules (i18n, theme, constants, utils) and wires them into
 * a single Vue 3 app mounted on #app.
 */

import { locales, LANGUAGE_ORDER, DEFAULT_LANG, t as i18nT } from './i18n/index.js';
import {
  COLOR_VALUES,
  COLOR_CODES,
  TOLERANCE_VALUES,
  DISPLAY_BAND_PATHS,
  RESULT_BAND_PATHS,
  getBandRoleKey,
  BAND_COUNTS,
  DEFAULT_BAND_COLOR,
} from './constants/resistor.js';
import { formatValue, parseResistanceInput } from './utils/format.js';
import {
  THEME_CYCLE,
  loadTheme,
  saveTheme,
  applyTheme,
  nextTheme,
  watchSystemTheme,
} from './theme/theme.js';

const { createApp, reactive, computed, watch, onMounted, onBeforeUnmount } = Vue;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Reads stored language from localStorage, falling back to browser language or default. */
function loadLanguage() {
  const stored = localStorage.getItem('resistor-calc-lang');
  if (stored && locales[stored]) return stored;

  // Attempt to match browser language
  const browserLang = navigator.language?.split('-')[0];
  if (browserLang && locales[browserLang]) return browserLang;

  return DEFAULT_LANG;
}

/** Persists language to localStorage. */
function saveLanguage(lang) {
  localStorage.setItem('resistor-calc-lang', lang);
}

/** Creates a fresh band object. */
function makeBand(color = DEFAULT_BAND_COLOR) {
  return { color, showOptions: false };
}

// ─── App ──────────────────────────────────────────────────────────────────────

const App = {
  setup() {
    // ── State ────────────────────────────────────────────────────────────────

    const state = reactive({
      currentLanguage: DEFAULT_LANG,
      selectedBands: 4,
      bands: [],
      targetValue: '',
      inverseResults: null,
      inverseError: '',
      themeMode: 'auto',
      flagsLoaded: false,
    });

    // ── i18n ─────────────────────────────────────────────────────────────────

    /** Translate a key in the current language */
    const t = (key) => i18nT(state.currentLanguage, key);

    const availableLanguages = computed(() =>
      LANGUAGE_ORDER.map((lang) => locales[lang])
    );

    function changeLanguage(lang) {
      if (!locales[lang]) return;
      state.currentLanguage = lang;
      saveLanguage(lang);
      // Update <html lang> attribute for accessibility
      document.documentElement.lang = lang;
    }

    // ── Theme ─────────────────────────────────────────────────────────────────

    function cycleTheme() {
      state.themeMode = nextTheme(state.themeMode);
      applyTheme(state.themeMode);
      saveTheme(state.themeMode);
    }

    const themeIcon = computed(() => {
      if (state.themeMode === 'light') return '☀️';
      if (state.themeMode === 'dark') return '🌙';
      return '⚙️';
    });

    const themeLabel = computed(() => t(`theme${capitalize(state.themeMode)}`));

    // ── Bands ─────────────────────────────────────────────────────────────────

    function initializeBands() {
      state.bands = Array.from({ length: state.selectedBands }, () => makeBand());
    }

    function selectColor(band, color) {
      band.color = color;
      band.showOptions = false;
    }

    function toggleColorOptions(band) {
      // Close all other open dropdowns first
      state.bands.forEach((b) => {
        if (b !== band) b.showOptions = false;
      });
      band.showOptions = !band.showOptions;
    }

    function resetBands() {
      initializeBands();
      state.targetValue = '';
      state.inverseResults = null;
      state.inverseError = '';
    }

    // Returns the i18n key for a band's role label
    function bandRoleLabel(index) {
      const roleKey = getBandRoleKey(index, state.selectedBands);
      return t(`bandRoles.${roleKey}`);
    }

    // ── Computed: resistor display ────────────────────────────────────────────

    const displayBands = computed(() =>
      state.bands.map((band, index) => ({
        path: DISPLAY_BAND_PATHS[state.selectedBands][index],
        color: COLOR_CODES[band.color],
      }))
    );

    const resistorValue = computed(() => {
      const { bands, selectedBands } = state;
      if (bands.length < selectedBands) return '—';

      // Build the digit string from the first (N-2) bands
      let digits = '';
      for (let i = 0; i < selectedBands - 2; i++) {
        const v = COLOR_VALUES[bands[i].color];
        if (v === undefined || v < 0) return '—';
        digits += v;
      }

      const multiplierColor = bands[selectedBands - 2]?.color;
      const multiplierExp = COLOR_VALUES[multiplierColor];
      if (multiplierExp === undefined) return '—';

      const rawValue = parseInt(digits, 10) * Math.pow(10, multiplierExp);
      if (!isFinite(rawValue)) return '—';

      return formatValue(rawValue);
    });

    const tolerance = computed(() => {
      const band = state.bands[state.selectedBands - 1];
      return band ? (TOLERANCE_VALUES[band.color] ?? 20) : 20;
    });

    // ── Inverse calculator ────────────────────────────────────────────────────

    function calculateInverse() {
      state.inverseError = '';
      const value = parseResistanceInput(state.targetValue);

      if (isNaN(value) || value <= 0) {
        state.inverseError = t('pleaseEnterValidValue');
        state.inverseResults = null;
        return;
      }

      const results = BAND_COUNTS
        .map((count) => calculateBandsForValue(value, count))
        .filter(Boolean);

      state.inverseResults = results.length ? results : null;
      if (!results.length) {
        state.inverseError = t('noResults');
      }
    }

    function clearInverse() {
      state.targetValue = '';
      state.inverseResults = null;
      state.inverseError = '';
    }

    /**
     * Finds the color band combination for a given resistance value and band count.
     *
     * @param {number} value      Resistance in ohms
     * @param {number} bandCount  3, 4, 5, or 6
     * @returns {{ bands: number, colors: string[], tolerance: number } | null}
     */
    function calculateBandsForValue(value, bandCount) {
      const digitCount = bandCount - 2; // number of significant digit bands

      // Normalize the value to find the exponent
      let exponent = 0;
      let temp = value;
      while (temp >= 10) { temp /= 10; exponent++; }
      while (temp < 1 && temp > 0) { temp *= 10; exponent--; }

      // Extract the required number of significant digits
      const significand = Math.round(temp * Math.pow(10, digitCount - 1));
      const digits = significand.toString().padStart(digitCount, '0').slice(0, digitCount);
      const multiplierExp = exponent - (digitCount - 1);

      // Validate multiplier is in range
      const validExponents = Object.values(COLOR_VALUES);
      if (!validExponents.includes(multiplierExp)) return null;

      const colors = [];

      // Digit bands
      for (let i = 0; i < digitCount; i++) {
        const digit = parseInt(digits[i], 10);
        const colorEntry = Object.entries(COLOR_VALUES).find(
          ([, v]) => v === digit && v >= 0
        );
        if (!colorEntry) return null;
        colors.push(colorEntry[0]);
      }

      // Multiplier band
      const multEntry = Object.entries(COLOR_VALUES).find(
        ([, v]) => v === multiplierExp
      );
      if (!multEntry) return null;
      colors.push(multEntry[0]);

      // Tolerance band (default Gold = ±5%)
      colors.push('Dourado');

      return { bands: bandCount, colors, tolerance: 5 };
    }

    function getResultBandPath(totalBands, index) {
      return RESULT_BAND_PATHS[totalBands]?.[index] ?? '';
    }

    // ── Color helpers exposed to template ─────────────────────────────────────

    /** Returns translated color name for a color key */
    function colorName(key) {
      return t(`colors.${key}`);
    }

    /** Sorted color keys valid as digit bands (values 0–9) */
    const digitColors = computed(() =>
      Object.keys(COLOR_VALUES).filter((k) => COLOR_VALUES[k] >= 0)
    );

    /** All color keys (including Gold/Silver for multiplier/tolerance) */
    const allColors = computed(() => Object.keys(COLOR_VALUES));

    // ── Lazy-load flag images ─────────────────────────────────────────────────

    function loadFlagImages() {
      // Map from language code to flagcdn.com country code
      const flagMap = {
        pt: 'br',
        en: 'us',
        es: 'es',
        de: 'de',
        fr: 'fr',
        it: 'it',
        ja: 'jp',
        zh: 'cn',
      };

      const promises = LANGUAGE_ORDER.map((lang) => {
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = img.onerror = resolve;
          img.src = `https://flagcdn.com/32x24/${flagMap[lang]}.png`;
        });
      });

      Promise.all(promises).then(() => {
        state.flagsLoaded = true;
      });
    }

    // ── Click-outside handler ────────────────────────────────────────────────

    function handleClickOutside(event) {
      const path = event.composedPath?.() ?? [];
      const clickedInsideDropdown = path.some(
        (el) => el.classList?.contains('color-picker')
      );
      if (!clickedInsideDropdown) {
        state.bands.forEach((b) => { b.showOptions = false; });
      }
    }

    // ── Watcher: band count change ────────────────────────────────────────────

    watch(
      () => state.selectedBands,
      () => initializeBands(),
      { immediate: true }
    );

    // ── Lifecycle ─────────────────────────────────────────────────────────────

    let cleanupSystemThemeWatcher;

    onMounted(() => {
      // Restore language
      state.currentLanguage = loadLanguage();
      document.documentElement.lang = state.currentLanguage;

      // Restore and apply theme
      state.themeMode = loadTheme();
      applyTheme(state.themeMode);

      // React to OS theme changes in auto mode
      cleanupSystemThemeWatcher = watchSystemTheme(() => {
        if (state.themeMode === 'auto') applyTheme('auto');
      });

      // Reveal app, hide loader
      document.getElementById('loader').style.display = 'none';
      document.getElementById('app').style.display = 'flex';

      // Attach global click handler
      document.addEventListener('click', handleClickOutside, { passive: true });

      // Lazy-load flag images in the background
      loadFlagImages();
    });

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside);
      cleanupSystemThemeWatcher?.();
    });

    // ── Expose to template ────────────────────────────────────────────────────

    return {
      state,
      t,
      availableLanguages,
      changeLanguage,
      cycleTheme,
      themeIcon,
      themeLabel,
      THEME_CYCLE,
      initializeBands,
      selectColor,
      toggleColorOptions,
      resetBands,
      bandRoleLabel,
      displayBands,
      resistorValue,
      tolerance,
      calculateInverse,
      clearInverse,
      getResultBandPath,
      colorName,
      digitColors,
      allColors,
      COLOR_CODES,
      COLOR_VALUES,
      BAND_COUNTS,
      // flagcdn map exposed for template
      flagCdnCode: { pt: 'br', en: 'us', es: 'es', de: 'de', fr: 'fr', it: 'it', ja: 'jp', zh: 'cn' },
    };
  },
};

// ── Bootstrap ──────────────────────────────────────────────────────────────────

createApp(App).mount('#app');

// ── Tiny private helper ────────────────────────────────────────────────────────

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
