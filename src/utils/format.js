/**
 * Formatting and parsing utilities for resistance values.
 */

/**
 * Formats a numeric resistance value into a human-readable string.
 *
 * Rules:
 *  - ≥ 1 000 000 Ω  → MΩ  (e.g. 1500000 → "1.5M")
 *  - ≥ 1 000 Ω      → kΩ  (e.g. 4700 → "4.7k")
 *  - < 1 000 Ω      → Ω   (e.g. 470 → "470")
 *
 * Trailing zeros after the decimal point are removed.
 * Up to 4 significant figures are kept to avoid floating-point noise.
 *
 * @param {number} value  Resistance in ohms
 * @returns {string}      Formatted string (without the "Ω" symbol)
 */
export function formatValue(value) {
  if (!isFinite(value) || isNaN(value)) return '—';

  let num, suffix;

  if (value >= 1_000_000) {
    num = value / 1_000_000;
    suffix = 'M';
  } else if (value >= 1_000) {
    num = value / 1_000;
    suffix = 'k';
  } else {
    num = value;
    suffix = '';
  }

  // Round to 4 significant figures to strip floating-point artifacts
  const rounded = parseFloat(num.toPrecision(4));
  // Remove unnecessary trailing zeros (e.g. "4.500" → "4.5", "1.000" → "1")
  const formatted = rounded.toString();

  return formatted + suffix;
}

/**
 * Parses a resistance string that may include k / M suffixes or the Ω symbol.
 *
 * Supported inputs (case-insensitive):
 *  - "4700", "4.7k", "4,7k", "4.7K", "1M", "1.5M", "470Ω", "4.7kΩ"
 *
 * Comma is treated as a decimal separator to support European locales.
 *
 * @param {string} input
 * @returns {number}  Resistance in ohms, or NaN if parsing fails
 */
export function parseResistanceInput(input) {
  if (typeof input !== 'string' || input.trim() === '') return NaN;

  // Normalize: remove Ω symbol, trim whitespace, replace comma with dot
  const clean = input.trim().replace(/Ω/g, '').replace(',', '.').trim();

  const match = clean.match(/^([+-]?[\d.]+)\s*([kKmMgG]?)$/);
  if (!match) return NaN;

  const base = parseFloat(match[1]);
  if (isNaN(base)) return NaN;

  const suffix = match[2].toLowerCase();
  const multipliers = { k: 1e3, m: 1e6, g: 1e9 };

  return base * (multipliers[suffix] ?? 1);
}
