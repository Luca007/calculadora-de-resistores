/**
 * Resistor color code constants.
 *
 * Color keys are internal identifiers (Portuguese names) used throughout
 * the application. Display names are provided via the i18n module.
 */

/** Maps color key → digit value (or multiplier exponent for special bands) */
export const COLOR_VALUES = Object.freeze({
  Preto:    0,
  Marrom:   1,
  Vermelho: 2,
  Laranja:  3,
  Amarelo:  4,
  Verde:    5,
  Azul:     6,
  Violeta:  7,
  Cinza:    8,
  Branco:   9,
  Dourado: -1,
  Prata:   -2,
});

/** Maps color key → CSS hex color */
export const COLOR_CODES = Object.freeze({
  Preto:    '#1a1a1a',
  Marrom:   '#8B4513',
  Vermelho: '#e53e3e',
  Laranja:  '#dd6b20',
  Amarelo:  '#ecc94b',
  Verde:    '#2f855a',
  Azul:     '#2b6cb0',
  Violeta:  '#553c9a',
  Cinza:    '#718096',
  Branco:   '#f7fafc',
  Dourado:  '#d69e2e',
  Prata:    '#a0aec0',
});

/**
 * Maps tolerance-band color key → tolerance percentage.
 * Only colors valid for the tolerance band are listed.
 */
export const TOLERANCE_VALUES = Object.freeze({
  Marrom:   1,
  Vermelho: 2,
  Verde:    0.5,
  Azul:     0.25,
  Violeta:  0.1,
  Cinza:    0.05,
  Dourado:  5,
  Prata:    10,
});

/**
 * SVG path strings for each band position on the main resistor display.
 * ViewBox is 600×150. Indexed by band count, then by band index.
 */
export const DISPLAY_BAND_PATHS = Object.freeze({
  3: [
    'M180,35 L200,45 L200,105 L180,115 Z',
    'M260,45 L280,45 L280,105 L260,105 Z',
    'M420,35 L440,35 L440,115 L420,115 Z',
  ],
  4: [
    'M180,35 L200,45 L200,105 L180,115 Z',
    'M220,45 L240,45 L240,105 L220,105 Z',
    'M260,45 L280,45 L280,105 L260,105 Z',
    'M420,35 L440,35 L440,115 L420,115 Z',
  ],
  5: [
    'M180,35 L200,45 L200,105 L180,115 Z',
    'M220,45 L240,45 L240,105 L220,105 Z',
    'M260,45 L280,45 L280,105 L260,105 Z',
    'M300,45 L320,45 L320,105 L300,105 Z',
    'M420,35 L440,35 L440,115 L420,115 Z',
  ],
  6: [
    'M180,35 L200,45 L200,105 L180,115 Z',
    'M220,45 L240,45 L240,105 L220,105 Z',
    'M260,45 L280,45 L280,105 L260,105 Z',
    'M300,45 L320,45 L320,105 L300,105 Z',
    'M380,45 L400,45 L400,105 L380,105 Z',
    'M420,35 L440,35 L440,115 L420,115 Z',
  ],
});

/**
 * SVG path strings for each band in the inverse-calculator result cards.
 * ViewBox is 400×150. Indexed by band count, then by band index.
 */
export const RESULT_BAND_PATHS = Object.freeze({
  3: [
    'M120,35 L140,45 L140,105 L120,115 Z',
    'M180,45 L200,45 L200,105 L180,105 Z',
    'M280,35 L300,35 L300,115 L280,115 Z',
  ],
  4: [
    'M120,35 L140,45 L140,105 L120,115 Z',
    'M160,45 L180,45 L180,105 L160,105 Z',
    'M200,45 L220,45 L220,105 L200,105 Z',
    'M280,35 L300,35 L300,115 L280,115 Z',
  ],
  5: [
    'M120,35 L140,45 L140,105 L120,115 Z',
    'M150,45 L170,45 L170,105 L150,105 Z',
    'M180,45 L200,45 L200,105 L180,105 Z',
    'M210,45 L230,45 L230,105 L210,105 Z',
    'M280,35 L300,35 L300,115 L280,115 Z',
  ],
  6: [
    'M120,35 L140,45 L140,105 L120,115 Z',
    'M150,45 L170,45 L170,105 L150,105 Z',
    'M180,45 L200,45 L200,105 L180,105 Z',
    'M210,45 L230,45 L230,105 L210,105 Z',
    'M260,45 L280,45 L280,105 L260,105 Z',
    'M280,35 L300,35 L300,115 L280,115 Z',
  ],
});

/**
 * Returns the i18n key for the role of a band at a given index,
 * based on the total number of bands.
 *
 * Band roles:
 *  - 3 bands: digit1, multiplier, tolerance
 *  - 4 bands: digit1, digit2, multiplier, tolerance
 *  - 5 bands: digit1, digit2, digit3, multiplier, tolerance
 *  - 6 bands: digit1, digit2, digit3, multiplier, tolerance, tempCoeff
 *
 * @param {number} index      Zero-based band index
 * @param {number} totalBands Total number of bands (3–6)
 * @returns {string}          i18n key under `bandRoles`
 */
export function getBandRoleKey(index, totalBands) {
  const digitCount = totalBands - 2;
  if (index < digitCount) return `digit${index + 1}`;
  if (index === digitCount) return 'multiplier';
  if (index === digitCount + 1) return 'tolerance';
  return 'tempCoeff';
}

/** Ordered list of supported band counts */
export const BAND_COUNTS = Object.freeze([3, 4, 5, 6]);

/** Default color assigned to each band on initialization */
export const DEFAULT_BAND_COLOR = 'Preto';
