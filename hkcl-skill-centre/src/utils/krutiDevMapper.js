/**
 * Kruti Dev 010 (Remington) QWERTY-to-Unicode Devanagari key mapper.
 * Allows students to practice Kruti Dev 010 Remington layout on any standard
 * English keyboard without requiring OS-level legacy font installation.
 */

const KRUTI_DEV_KEY_MAP = {
  // Consonants & common conjuncts
  d: 'क',
  D: 'क्',
  '[': 'ख',
  '{': 'ख्',
  x: 'ग',
  X: 'ग्',
  '?': 'घ',
  i: 'प',
  I: 'प्',
  q: 'फ',
  Q: 'फ्',
  c: 'ब',
  C: 'ब्',
  H: 'भ्',
  y: 'भ',
  e: 'म',
  E: 'म्',
  j: 'र',
  u: 'न',
  U: 'न्',
  r: 'त',
  R: 'त्',
  F: 'थ्',
  n: 'द',
  o: 'व',
  O: 'व्',
  y2: 'य',
  ';': 'य',
  ':': 'य्',
  y3: 'ल',
  '\\': 'ल',
  l: 'स',
  L: 'स्',
  "'": 'श',
  '"': 'ष्',
  g: 'ह',
  G: 'ह्',
  p: 'च',
  P: 'च्',
  N: 'छ',
  t: 'ज',
  T: 'ज्',
  '>': 'झ',
  V: 'ट',
  B: 'ठ',
  M: 'ड',
  '<': 'ढ',
  '.': 'ण',
  '~': 'ज्ञ',
  '%': 'त्र',
  '^': 'क्ष',
  '&': 'श्र',
  J: 'श्र',

  // Vowels & Matras
  v: 'अ',
  k: 'ा',
  f: 'ि',
  h: 'ी',
  w: 'ु',
  W: 'ू',
  s: 'े',
  S: 'ै',
  a: 'ो',
  A: 'ौ',
  '`': 'ृ',
  M2: 'ं',
  Z: 'र्',
  z: '्र',
  '/': '्',
  '|': '।',
};

/**
 * Maps a single QWERTY keystroke in Kruti Dev 010 Remington mode to Devanagari.
 * Returns null if the key should be handled normally (e.g. space, numbers, Enter).
 */
export function mapKrutiDevKey(key) {
  if (!key || key.length !== 1) return null;
  if (Object.prototype.hasOwnProperty.call(KRUTI_DEV_KEY_MAP, key)) {
    return KRUTI_DEV_KEY_MAP[key];
  }
  return null;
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
