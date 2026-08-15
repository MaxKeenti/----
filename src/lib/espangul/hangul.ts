import type { DecomposedHangulBlock, HangulBlock } from './types';

export const LEADING_JAMO = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ',
  'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
] as const;

export const VOWEL_JAMO = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ',
  'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'
] as const;

export const FINAL_JAMO = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ',
  'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
] as const;

export const KEYBOARD_TYPEABLE_LEADING = new Set<string>(LEADING_JAMO);
export const KEYBOARD_TYPEABLE_VOWELS = new Set<string>(VOWEL_JAMO);
export const LEGAL_FINALS = new Set<string>(FINAL_JAMO.filter(Boolean));

const HANGUL_BASE = 0xac00;
const HANGUL_END = 0xd7a3;
const VOWEL_COUNT = 21;
const FINAL_COUNT = 28;

export function composeHangul(block: HangulBlock): string {
  const leading = LEADING_JAMO.indexOf(block.onset as (typeof LEADING_JAMO)[number]);
  const vowel = VOWEL_JAMO.indexOf(block.vowel as (typeof VOWEL_JAMO)[number]);
  const final = block.coda
    ? FINAL_JAMO.indexOf(block.coda as (typeof FINAL_JAMO)[number])
    : 0;

  if (leading < 0 || vowel < 0 || final < 0) {
    throw new Error(`Cannot compose modern Hangul block ${block.onset}${block.vowel}${block.coda ?? ''}`);
  }

  return String.fromCodePoint(HANGUL_BASE + (leading * VOWEL_COUNT + vowel) * FINAL_COUNT + final);
}

export function isPrecomposedHangul(character: string): boolean {
  const codePoint = character.codePointAt(0);
  return codePoint !== undefined && codePoint >= HANGUL_BASE && codePoint <= HANGUL_END;
}

export function decomposeHangul(text: string): DecomposedHangulBlock[] {
  const result: DecomposedHangulBlock[] = [];
  Array.from(text.normalize('NFC')).forEach((character, codePointIndex) => {
    const codePoint = character.codePointAt(0);
    if (codePoint === undefined || codePoint < HANGUL_BASE || codePoint > HANGUL_END) return;
    const offset = codePoint - HANGUL_BASE;
    const leading = Math.floor(offset / (VOWEL_COUNT * FINAL_COUNT));
    const vowel = Math.floor((offset % (VOWEL_COUNT * FINAL_COUNT)) / FINAL_COUNT);
    const final = offset % FINAL_COUNT;
    result.push({
      character,
      codePointIndex,
      onset: LEADING_JAMO[leading],
      vowel: VOWEL_JAMO[vowel],
      ...(final ? { coda: FINAL_JAMO[final] } : {}),
      ...(VOWEL_JAMO[vowel] === 'ㅡ' ? { structural: 'support' as const } : {}),
      ...(LEADING_JAMO[leading] === 'ㅇ' ? { silentOnset: true } : {})
    });
  });
  return result;
}
