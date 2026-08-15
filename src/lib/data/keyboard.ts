import { decomposeHangul } from '$lib/espangul/hangul';

export interface KeyboardEntry {
  jamo: string;
  keys: string[];
  shifted?: boolean;
}

export const keyboardEntries: KeyboardEntry[] = [
  { jamo: 'ㄱ', keys: ['R'] }, { jamo: 'ㄴ', keys: ['S'] }, { jamo: 'ㄷ', keys: ['E'] },
  { jamo: 'ㄹ', keys: ['F'] }, { jamo: 'ㅁ', keys: ['A'] }, { jamo: 'ㅂ', keys: ['Q'] },
  { jamo: 'ㅅ', keys: ['T'] }, { jamo: 'ㅇ', keys: ['D'] }, { jamo: 'ㅈ', keys: ['W'] },
  { jamo: 'ㅊ', keys: ['C'] }, { jamo: 'ㅋ', keys: ['Z'] }, { jamo: 'ㅌ', keys: ['X'] },
  { jamo: 'ㅍ', keys: ['V'] }, { jamo: 'ㅎ', keys: ['G'] },
  { jamo: 'ㅏ', keys: ['K'] }, { jamo: 'ㅔ', keys: ['P'] }, { jamo: 'ㅣ', keys: ['L'] },
  { jamo: 'ㅗ', keys: ['H'] }, { jamo: 'ㅜ', keys: ['N'] }, { jamo: 'ㅑ', keys: ['I'] },
  { jamo: 'ㅛ', keys: ['Y'] }, { jamo: 'ㅠ', keys: ['B'] }, { jamo: 'ㅡ', keys: ['M'] },
  { jamo: 'ㄲ', keys: ['Shift', 'R'], shifted: true },
  { jamo: 'ㄸ', keys: ['Shift', 'E'], shifted: true },
  { jamo: 'ㅃ', keys: ['Shift', 'Q'], shifted: true },
  { jamo: 'ㅆ', keys: ['Shift', 'T'], shifted: true },
  { jamo: 'ㅉ', keys: ['Shift', 'W'], shifted: true },
  { jamo: 'ㅖ', keys: ['Shift', 'P'], shifted: true },
  { jamo: 'ㅘ', keys: ['H', 'K'] }, { jamo: 'ㅞ', keys: ['N', 'P'] },
  { jamo: 'ㅟ', keys: ['N', 'L'] }
];

export const simpleKeyboardEntries = keyboardEntries.filter((entry) => entry.keys.length === 1);
export const shiftedKeyboardEntries = keyboardEntries.filter((entry) => entry.shifted);
export const compoundKeyboardEntries = keyboardEntries.filter((entry) => entry.keys.length > 1 && !entry.shifted);

const keysByJamo = new Map(keyboardEntries.map((entry) => [entry.jamo, entry.keys]));

export function keystrokesForEspangul(text: string): string[] {
  const strokes: string[] = [];
  for (const character of Array.from(text.normalize('NFC'))) {
    if (character === "'") {
      strokes.push("'");
      continue;
    }
    const block = decomposeHangul(character)[0];
    if (!block) {
      strokes.push(character);
      continue;
    }
    for (const jamo of [block.onset, block.vowel, block.coda].filter(Boolean) as string[]) {
      const keys = keysByJamo.get(jamo);
      strokes.push(keys ? keys.join('+') : jamo);
    }
  }
  return strokes;
}
