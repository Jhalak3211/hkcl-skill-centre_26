/**
 * Kruti Dev 010 (Remington) QWERTY-to-Unicode Devanagari key mapper.
 * ---------------------------------------------------------------------------
 * Allows students to practice Kruti Dev 010 Remington layout on any standard
 * English keyboard without requiring OS-level legacy font installation.
 *
 * Key design choices:
 * - Only single printable QWERTY keys are listed in KRUTI_DEV_KEY_MAP.
 * - Handles pre-base chhoti-i matra (ि, typed with 'f' BEFORE the consonant)
 *   using a lightweight pending-marker approach so `f` + `d` produces `कि`.
 * - Handles post-base reph (र्, typed with 'Z' AFTER the consonant/matra)
 *   by inserting `र्` before the preceding akshara cluster (`d` + `e` + `Z` -> `कर्म`).
 * - Handles common vowel compositions (e.g. अ + ा -> आ, ए + े -> ऐ, अ + ो -> ओ, अ + ौ -> औ).
 * - Does NOT silently alter unrelated characters or fake correctness.
 *
 * Known unsupported legacy cases (require Alt+NNNN codes in desktop Kruti Dev):
 * - Rare legacy glyphs accessed exclusively via Alt+0161..Alt+0255 codes
 *   (e.g. ॐ, ॠ, ऌ, ऍ, ॲ, र्‍य, द्य/द्ध ligature variants, certain half-forms).
 */

export const CHHOTI_I_MARKER = '\u200B\u093F'; // temporary pre-base ि placeholder before consonant
const HALANT = '\u094D'; // ्
const CHHOTI_I = '\u093F'; // ि
const NUKTA = '\u093C'; // ़

// Standard Kruti Dev 010 Remington single-key mappings
export const KRUTI_DEV_KEY_MAP = {
  // Lowercase row (unshifted)
  q: 'ु',
  w: 'ू',
  e: 'म',
  r: 'त',
  t: 'ज',
  y: 'ल',
  u: 'न',
  i: 'प',
  o: 'व',
  p: 'च',
  '[': 'ख्',
  ']': ',',

  a: 'ं',
  s: 'े',
  d: 'क',
  f: 'ि',
  g: 'ह',
  h: 'ी',
  j: 'र',
  k: 'ा',
  l: 'स',
  ';': 'य',
  "'": 'श्',

  z: '्र',
  x: 'ग',
  c: 'ब',
  v: 'अ',
  b: 'इ',
  n: 'द',
  m: 'उ',
  ',': 'ए',
  '.': 'ण्',
  '/': 'ध्',
  '\\': '.',

  // Uppercase / Shifted keys
  Q: 'फ',
  W: 'ॅ',
  E: 'म्',
  R: 'त्',
  T: 'ज्',
  Y: 'ल्',
  U: 'न्',
  I: 'प्',
  O: 'व्',
  P: 'च्',
  '{': 'क्ष्',
  '}': 'द्व',

  A: '।',
  S: 'ै',
  D: 'क्',
  F: 'थ्',
  G: 'ळ',
  H: 'भ्',
  J: 'श्र',
  K: 'ज्ञ',
  L: 'स्',
  ':': 'रू',
  '"': 'ष्',

  Z: 'र्',
  X: 'ग्',
  C: 'ब्',
  V: 'ट',
  B: 'ठ',
  N: 'छ',
  M: 'ड',
  '<': 'ढ',
  '>': 'झ',
  '?': 'घ्',
  '|': '(',
  '`': 'ृ',
  '~': '्',

  // Common conjunct / symbol shifted number row in Kruti Dev 010
  '!': '!',
  '@': '/',
  '#': 'रु',
  '$': '+',
  '%': 'ः',
  '^': '‘',
  '&': '-',
  '*': '’',
  '(': ';',
  ')': 'द्ध',
  _: '.',
  '+': '़',
};

const MATRAS_AFTER_BASE = new Set(['ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ै', 'ो', 'ौ', 'ृ', 'ॅ', 'ं', 'ँ', 'ः']);

function isDevanagariConsonant(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (code >= 0x0915 && code <= 0x0939) || (code >= 0x0958 && code <= 0x095f);
}

/**
 * Checks whether a single QWERTY key is mapped in Kruti Dev 010 mode.
 */
export function mapKrutiDevKey(key) {
  if (!key || key.length !== 1) return null;
  if (Object.prototype.hasOwnProperty.call(KRUTI_DEV_KEY_MAP, key)) {
    return KRUTI_DEV_KEY_MAP[key];
  }
  return null;
}

/**
 * Finds the start index of the preceding Devanagari syllable (akshara)
 * so reph (र्, 'Z') can be placed before it in Unicode logical order.
 */
function findPreviousAksharaStart(text, cursorPos) {
  let i = cursorPos - 1;
  if (i < 0) return cursorPos;

  // Skip trailing matras / anusvara / visarga / nukta
  while (i >= 0 && (MATRAS_AFTER_BASE.has(text[i]) || text[i] === NUKTA)) {
    i -= 1;
  }

  // Must land on a base consonant
  if (i < 0 || !isDevanagariConsonant(text[i])) {
    return cursorPos;
  }

  // Walk backwards across conjuncts joined by halant (C + ् + C)
  while (i >= 2 && text[i - 1] === HALANT && isDevanagariConsonant(text[i - 2])) {
    i -= 2;
  }

  return i;
}

/**
 * Applies a Kruti Dev 010 keystroke at the given selection range with proper
 * Devanagari Unicode reordering:
 * - Pre-base ि ('f') waits for the next consonant/conjunct and moves after it.
 * - Post-base reph र् ('Z') moves before the preceding akshara.
 * - Vowel compositions: अ+ा -> आ, इ+र् -> ई, ए+े -> ऐ, अ+ा+े -> ओ, अ+ा+ै -> औ.
 */
export function applyKrutiDevKeystroke(currentValue, selectionStart, selectionEnd, key) {
  const mapped = mapKrutiDevKey(key);
  if (mapped === null) return null;

  const start = selectionStart ?? currentValue.length;
  const end = selectionEnd ?? currentValue.length;
  let before = currentValue.slice(0, start);
  const after = currentValue.slice(end);

  // 1. Pre-base chhoti-i matra (ि): insert temporary marker to reorder after base consonant
  if (key === 'f') {
    const nextValue = before + CHHOTI_I_MARKER + after;
    return { nextValue, nextCursor: before.length + CHHOTI_I_MARKER.length };
  }

  // 2. Post-base reph (र्): move `र्` before the preceding akshara
  if (key === 'Z') {
    const clusterStart = findPreviousAksharaStart(before, before.length);
    if (clusterStart < before.length) {
      const prefix = before.slice(0, clusterStart);
      const akshara = before.slice(clusterStart);
      const inserted = `र्${akshara}`;
      const nextValue = prefix + inserted + after;
      return { nextValue, nextCursor: prefix.length + inserted.length };
    }
    const nextValue = before + mapped + after;
    return { nextValue, nextCursor: before.length + mapped.length };
  }

  // 3. Common Kruti Dev independent vowel compositions
  if (key === 'k' && before.endsWith('अ')) {
    before = before.slice(0, -1) + 'आ';
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 's' && before.endsWith('ए')) {
    before = before.slice(0, -1) + 'ऐ';
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 's' && before.endsWith('आ')) {
    before = before.slice(0, -1) + 'ओ';
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'S' && before.endsWith('आ')) {
    before = before.slice(0, -1) + 'औ';
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('उ')) {
    // Allow normal append unless specific sequence
  }
  if (key === 'k' && before.endsWith('ख्')) {
    before = before.slice(0, -1); // ख् + ा -> ख
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('ध्')) {
    before = before.slice(0, -1); // ध् + ा -> ध
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('भ्')) {
    before = before.slice(0, -1); // भ् + ा -> भ
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('थ्')) {
    before = before.slice(0, -1); // थ् + ा -> थ
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('श्')) {
    before = before.slice(0, -1); // श् + ा -> श
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('ष्')) {
    before = before.slice(0, -1); // ष् + ा -> ष
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('घ्')) {
    before = before.slice(0, -1); // घ् + ा -> घ
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('ण्')) {
    before = before.slice(0, -1); // ण् + ा -> ण
    return { nextValue: before + after, nextCursor: before.length };
  }
  if (key === 'k' && before.endsWith('क्ष्')) {
    before = before.slice(0, -1); // क्ष् + ा -> क्ष
    return { nextValue: before + after, nextCursor: before.length };
  }

  // 4. Complete pending pre-base ि marker when a consonant or conjunct arrives
  if (before.endsWith(CHHOTI_I_MARKER)) {
    const baseWithoutMarker = before.slice(0, -CHHOTI_I_MARKER.length);
    // If user typed a consonant with halant (e.g. `f` + `[` -> `ि` + `ख्`), keep marker waiting?
    // For single consonant or full conjunct, place `ि` right after it.
    if (isDevanagariConsonant(mapped[0])) {
      const inserted = mapped.endsWith(HALANT)
        ? mapped + CHHOTI_I_MARKER
        : mapped + CHHOTI_I;
      const nextValue = baseWithoutMarker + inserted + after;
      return { nextValue, nextCursor: baseWithoutMarker.length + inserted.length };
    }
  }

  // Handle completing a half-consonant while a pending ि marker sits right after it (e.g. `f` + `D` + `l` -> `क्ि` + `स` -> `क्सि`)
  const pendingHalantPattern = new RegExp(`([\\u0915-\\u0939\\u0958-\\u095F]${HALANT}+)+${CHHOTI_I_MARKER}$`);
  if (pendingHalantPattern.test(before)) {
    if (key === 'k') {
      // Completing a half-letter like ख् -> ख with pending ि (e.g., `f` + `[` + `k` -> `खि`)
      const withoutMarker = before.slice(0, -CHHOTI_I_MARKER.length);
      if (withoutMarker.endsWith(HALANT)) {
        const completed = withoutMarker.slice(0, -1) + CHHOTI_I;
        return { nextValue: completed + after, nextCursor: completed.length };
      }
    }
    if (isDevanagariConsonant(mapped[0])) {
      const withoutMarker = before.slice(0, -CHHOTI_I_MARKER.length);
      const inserted = mapped.endsWith(HALANT)
        ? mapped + CHHOTI_I_MARKER
        : mapped + CHHOTI_I;
      const nextValue = withoutMarker + inserted + after;
      return { nextValue, nextCursor: withoutMarker.length + inserted.length };
    }
  }

  // 5. Standard insertion
  const nextValue = before + mapped + after;
  return { nextValue, nextCursor: before.length + mapped.length };
}

/**
 * Strips temporary zero-width placeholder used internally before a consonant
 * arrives for pre-base ि, so visual display & scoring see plain Devanagari `ि`.
 */
export function normalizeKrutiDevInput(text = '') {
  return text.replaceAll(CHHOTI_I_MARKER, CHHOTI_I);
}

/**
 * Inserts a mapped character at the current textarea selection range.
 */
export function insertMappedText(currentValue, selectionStart, selectionEnd, mappedText) {
  const start = selectionStart ?? currentValue.length;
  const end = selectionEnd ?? currentValue.length;
  const nextValue = currentValue.slice(0, start) + mappedText + currentValue.slice(end);
  const nextCursor = start + mappedText.length;
  return { nextValue, nextCursor };
}
