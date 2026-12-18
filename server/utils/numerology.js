/**
 * Chaldean Numerology Calculator
 *
 * Authentic Chaldean Letter Mapping:
 * 1: A, I, J, Q, Y
 * 2: B, K, R
 * 3: C, G, L, S
 * 4: D, M, T
 * 5: E, H, N, X
 * 6: U, V, W
 * 7: O, Z
 * 8: F, P
 * (9 has no letter assigned in classical Chaldean numerology, though it appears in sums.)
 */

export const CHALDEAN_MAP = Object.freeze({
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
});

export const PLANETARY_RULERS = Object.freeze({
  1: 'Sun (Surya)',
  2: 'Moon (Chandra)',
  3: 'Jupiter (Guru)',
  4: 'Rahu / Uranus (North Node)',
  5: 'Mercury (Budha)',
  6: 'Venus (Shukra)',
  7: 'Ketu / Neptune (South Node)',
  8: 'Saturn (Shani)',
  9: 'Mars (Mangala)',
});

export const ROOT_KEYWORDS = Object.freeze({
  1: ['Leadership', 'Individuality', 'Initiative', 'Authority'],
  2: ['Harmony', 'Receptivity', 'Diplomacy', 'Emotional Intelligence'],
  3: ['Expansion', 'Creativity', 'Communication', 'Wisdom'],
  4: ['Structure', 'Unconventional Thinking', 'Discipline', 'Foundation'],
  5: ['Agility', 'Commerce', 'Persuasion', 'Adaptability'],
  6: ['Aesthetics', 'Luxury', 'Trust', 'Harmony & Care'],
  7: ['Depth', 'Research', 'Spirituality', 'Refinement'],
  8: ['Endurance', 'Material Stewardship', 'Karma', 'Long-Term Scale'],
  9: ['Courage', 'Completion', 'Compassion', 'Bold Vision'],
});

export function reduceToRoot(num) {
  let current = Math.abs(Math.trunc(num));
  const steps = [current];
  while (current > 9) {
    current = String(current)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
    steps.push(current);
  }
  return {
    root: current,
    steps,
  };
}

export function calculateChaldeanName(rawText) {
  const originalText = String(rawText || '').trim();
  if (!originalText) {
    throw new Error('Name text is required for Chaldean numerology calculation.');
  }

  const normalized = originalText
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();

  const letterBreakdown = [];
  const wordTotals = [];
  const words = normalized.split(/\s+/).filter(Boolean);

  let cleanedCharacters = '';

  for (const word of words) {
    let wordSum = 0;
    let wordChars = '';
    for (const ch of word) {
      if (CHALDEAN_MAP[ch] !== undefined) {
        const value = CHALDEAN_MAP[ch];
        letterBreakdown.push({ char: ch, value });
        wordSum += value;
        wordChars += ch;
        cleanedCharacters += ch;
      } else if (/[0-9]/.test(ch)) {
        const value = Number(ch);
        letterBreakdown.push({ char: ch, value });
        wordSum += value;
        wordChars += ch;
        cleanedCharacters += ch;
      }
    }
    if (wordChars.length > 0) {
      wordTotals.push({ word: wordChars, sum: wordSum });
    }
  }

  if (letterBreakdown.length === 0) {
    throw new Error(`No alphanumeric characters found in "${originalText}" for numerology.`);
  }

  const compoundNumber = letterBreakdown.reduce((acc, item) => acc + item.value, 0);
  const { root, steps } = reduceToRoot(compoundNumber);

  return {
    originalText,
    cleanedCharacters,
    letterBreakdown,
    wordTotals,
    compoundNumber,
    reductionSteps: steps,
    rootNumber: root,
    planetaryRuler: PLANETARY_RULERS[root] || 'Unknown',
    traditionalKeywords: ROOT_KEYWORDS[root] || [],
  };
}

export function calculateBirthNumerology(dateOfBirth) {
  // Expects YYYY-MM-DD
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateOfBirth || '').trim());
  if (!match) {
    throw new Error('Date of birth must be in YYYY-MM-DD format.');
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const { root: birthRoot } = reduceToRoot(day);

  const allDigitsSum = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`
    .split('')
    .reduce((acc, d) => acc + Number(d), 0);

  const { root: destinyRoot } = reduceToRoot(allDigitsSum);

  return {
    birthNumber: {
      day,
      value: birthRoot,
      planetaryRuler: PLANETARY_RULERS[birthRoot],
    },
    destinyNumber: {
      dateDigitsSum: allDigitsSum,
      value: destinyRoot,
      planetaryRuler: PLANETARY_RULERS[destinyRoot],
    },
  };
}

export function computeConsultationNumerology({ ownerName, productName, brandName, dateOfBirth }) {
  const ownerNameAnalysis = calculateChaldeanName(ownerName);
  const productNameAnalysis = calculateChaldeanName(productName);
  const brandNameAnalysis = calculateChaldeanName(brandName);
  const { birthNumber, destinyNumber } = calculateBirthNumerology(dateOfBirth);

  return {
    system: 'Chaldean',
    ownerNameAnalysis,
    productNameAnalysis,
    brandNameAnalysis,
    birthNumber,
    destinyNumber,
  };
}
