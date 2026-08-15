import { consonantOrder, vowelOrder } from '$lib/data/mappings';
import { KEYBOARD_TYPEABLE_LEADING, KEYBOARD_TYPEABLE_VOWELS } from './hangul';
import type { ConfigValidation, ConversionWarning, OrthographyConfig, Phoneme } from './types';

export function validateOrthographyConfig(config: OrthographyConfig): ConfigValidation {
  const errors: ConversionWarning[] = [];
  const warnings: ConversionWarning[] = [];
  const byJamo = new Map<string, Phoneme[]>();

  for (const phoneme of consonantOrder) {
    const jamo = config.consonants[phoneme];
    if (!KEYBOARD_TYPEABLE_LEADING.has(jamo)) {
      errors.push({
        code: 'invalid-consonant-jamo', category: 'unsupported', rule: 'config.modern-leading-jamo',
        message: `${phoneme} → ${jamo || '∅'} is not a modern keyboard-typeable leading jamo.`
      });
    }
    if (phoneme === 'theta' && !config.thetaActive) continue;
    byJamo.set(jamo, [...(byJamo.get(jamo) ?? []), phoneme]);
  }

  for (const phoneme of vowelOrder) {
    const jamo = config.vowels[phoneme];
    if (!KEYBOARD_TYPEABLE_VOWELS.has(jamo) || jamo === 'ㅡ') {
      errors.push({
        code: 'invalid-vowel-jamo', category: 'unsupported', rule: 'config.modern-vowel-jamo',
        message: `${phoneme} → ${jamo || '∅'} is not an available modern vowel jamo.`
      });
    }
    byJamo.set(jamo, [...(byJamo.get(jamo) ?? []), phoneme]);
  }

  const collisions = [...byJamo.entries()]
    .filter(([, phonemes]) => phonemes.length > 1)
    .map(([jamo, phonemes]) => ({ jamo, phonemes }));

  for (const collision of collisions) {
    warnings.push({
      code: 'mapping-collision', category: 'collision', rule: 'config.unique-reverse-value',
      message: `${collision.jamo} represents ${collision.phonemes.map((item) => `/${item}/`).join(', ')}; reverse reading chooses the first canonical value.`
    });
  }

  return { valid: errors.length === 0, errors, warnings, collisions };
}
