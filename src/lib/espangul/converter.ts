import { consonantOrder, vowelOrder } from '$lib/data/mappings';
import { validateOrthographyConfig } from './config';
import { composeHangul, decomposeHangul, isPrecomposedHangul, LEGAL_FINALS } from './hangul';
import { analyzeSpanishWord } from './phonology';
import { tokenizeText } from './tokenizer';
import type {
  BlockTrace,
  ConsonantPhoneme,
  ConversionResult,
  ConversionTrace,
  ConversionWarning,
  OrthographyConfig,
  Phoneme,
  VowelPhoneme
} from './types';

const canonicalConsonants: Record<ConsonantPhoneme, string> = {
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', f: 'f', s: 's', x: 'j',
  ch: 'ch', m: 'm', n: 'n', ny: 'ñ', l: 'l', r: 'r', rr: 'rr', y: 'y', theta: 'z'
};

const canonicalVowels: Record<VowelPhoneme, string> = {
  a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', ya: 'ia', ye: 'ie', yo: 'io', yu: 'iu',
  wa: 'ua', we: 'ue', wi: 'ui'
};

function encodeWord(source: string, config: OrthographyConfig): ConversionTrace {
  const analysis = analyzeSpanishWord(source, config);
  const blocks: BlockTrace[] = [];
  const warnings = [...analysis.warnings];

  if (!analysis.preserveSource) {
    for (const syllable of analysis.syllables) {
      const onset = syllable.onset;
      const onsetSupports = onset.slice(0, -1);
      const mainOnset = onset.at(-1);
      let firstInSyllable = true;

      const pushBlock = (block: BlockTrace['block']) => {
        const stressBefore = syllable.explicitStress && firstInSyllable;
        blocks.push({ block, character: composeHangul(block), stressBefore });
        firstInSyllable = false;
      };

      for (const consonant of onsetSupports) {
        pushBlock({
          onset: config.consonants[consonant.phoneme as ConsonantPhoneme],
          vowel: 'ㅡ', structural: 'support', syllableIndex: syllable.index
        });
      }

      const firstCoda = syllable.coda[0];
      const codaJamo = firstCoda
        ? config.consonants[firstCoda.phoneme as ConsonantPhoneme]
        : undefined;
      const attachCoda = codaJamo && LEGAL_FINALS.has(codaJamo) ? codaJamo : undefined;
      pushBlock({
        onset: mainOnset ? config.consonants[mainOnset.phoneme as ConsonantPhoneme] : 'ㅇ',
        vowel: config.vowels[syllable.nucleus.phoneme as VowelPhoneme],
        ...(attachCoda ? { coda: attachCoda } : {}),
        ...(!mainOnset ? { silentOnset: true } : {}),
        syllableIndex: syllable.index
      });

      const remainingCodas = attachCoda ? syllable.coda.slice(1) : syllable.coda;
      for (const consonant of remainingCodas) {
        pushBlock({
          onset: config.consonants[consonant.phoneme as ConsonantPhoneme],
          vowel: 'ㅡ', structural: 'support', syllableIndex: syllable.index
        });
      }
    }
  }

  const output = analysis.preserveSource
    ? source
    : blocks.map((item) => `${item.stressBefore ? "'" : ''}${item.character}`).join('').normalize('NFC');
  return {
    source,
    normalized: analysis.normalized,
    phonemes: analysis.phonemes,
    syllables: analysis.syllables,
    blocks,
    output,
    rules: analysis.rules,
    warnings
  };
}

export function analyzeSpanish(text: string, config: OrthographyConfig): ConversionResult {
  const validation = validateOrthographyConfig(config);
  const warnings: ConversionWarning[] = [...validation.errors, ...validation.warnings];
  const traces: ConversionTrace[] = [];
  const output = tokenizeText(text).map((item) => {
    if (item.kind !== 'word') return item.value;
    const trace = encodeWord(item.value, config);
    traces.push(trace);
    warnings.push(...trace.warnings);
    return trace.output;
  }).join('').normalize('NFC');
  return { output, warnings, traces };
}

export function spanishToEspangul(text: string, config: OrthographyConfig): ConversionResult {
  return analyzeSpanish(text, config);
}

type ReverseToken = { phoneme: Phoneme; stressed?: boolean; blockIndex: number };

function reverseLookup(config: OrthographyConfig) {
  const consonants = new Map<string, ConsonantPhoneme>();
  for (const phoneme of consonantOrder) {
    if (phoneme === 'theta' && !config.thetaActive) continue;
    if (!consonants.has(config.consonants[phoneme])) consonants.set(config.consonants[phoneme], phoneme);
  }
  const vowels = new Map<string, VowelPhoneme>();
  for (const phoneme of vowelOrder) {
    if (!vowels.has(config.vowels[phoneme])) vowels.set(config.vowels[phoneme], phoneme);
  }
  return { consonants, vowels };
}

function accentReading(reading: string): string {
  const chars = Array.from(reading);
  const strong = chars.findIndex((char) => ['a', 'e', 'o'].includes(char));
  const vowelIndexes = chars.map((char, index) => 'aeiou'.includes(char) ? index : -1).filter((index) => index >= 0);
  const target = strong >= 0 ? strong : vowelIndexes.at(-1);
  if (target === undefined) return reading;
  const acute: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
  chars[target] = acute[chars[target]] ?? chars[target];
  return chars.join('');
}

function reverseWord(word: string, config: OrthographyConfig): string {
  const lookup = reverseLookup(config);
  const tokens: ReverseToken[] = [];
  let pendingStress = false;
  let blockIndex = 0;

  for (const character of Array.from(word.normalize('NFC'))) {
    if (character === "'") {
      pendingStress = true;
      continue;
    }
    const block = decomposeHangul(character)[0];
    if (!block) continue;
    const onset = block.onset === 'ㅇ' ? undefined : lookup.consonants.get(block.onset);
    if (onset) tokens.push({ phoneme: onset, blockIndex });
    if (block.vowel !== 'ㅡ') {
      const vowel = lookup.vowels.get(block.vowel);
      if (vowel) {
        tokens.push({ phoneme: vowel, blockIndex, ...(pendingStress ? { stressed: true } : {}) });
        pendingStress = false;
      }
    }
    if (block.coda) {
      const coda = lookup.consonants.get(block.coda);
      if (coda) tokens.push({ phoneme: coda, blockIndex });
    }
    blockIndex += 1;
  }

  // Separate weak+strong vowel blocks come from an accented weak-vowel
  // hiatus in the forward pipeline. Restore the acute in the reading.
  for (let index = 0; index < tokens.length - 1; index += 1) {
    const current = tokens[index];
    const next = tokens[index + 1];
    if (
      (current.phoneme === 'i' || current.phoneme === 'u') &&
      ['a', 'e', 'o'].includes(next.phoneme) &&
      current.blockIndex !== next.blockIndex &&
      !current.stressed
    ) current.stressed = true;
  }

  return tokens.map((item, index) => {
    let reading: string;
    if (item.phoneme in canonicalVowels) {
      reading = canonicalVowels[item.phoneme as VowelPhoneme];
    } else {
      const consonant = item.phoneme as ConsonantPhoneme;
      if (consonant === 'rr') {
        const previous = tokens[index - 1]?.phoneme;
        reading = index === 0 || previous === 'n' || previous === 'l' || previous === 's' ? 'r' : 'rr';
      } else {
        reading = canonicalConsonants[consonant];
      }
    }
    return item.stressed ? accentReading(reading) : reading;
  }).join('');
}

export function espangulToSpanish(text: string, config: OrthographyConfig): ConversionResult {
  const validation = validateOrthographyConfig(config);
  const warnings = [...validation.errors, ...validation.warnings];
  const characters = Array.from(text.normalize('NFC'));
  let output = '';
  let index = 0;
  while (index < characters.length) {
    if (isPrecomposedHangul(characters[index]) || characters[index] === "'") {
      let end = index + 1;
      while (end < characters.length && (isPrecomposedHangul(characters[end]) || characters[end] === "'")) end += 1;
      output += reverseWord(characters.slice(index, end).join(''), config);
      index = end;
    } else {
      output += characters[index];
      index += 1;
    }
  }
  return { output: output.normalize('NFC'), warnings, traces: [] };
}
