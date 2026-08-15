import type {
  ConversionWarning,
  OrthographyConfig,
  PhonemeToken,
  SpanishSyllable,
  VowelPhoneme
} from './types';

export interface WordPhonology {
  normalized: string;
  phonemes: PhonemeToken[];
  syllables: SpanishSyllable[];
  rules: string[];
  warnings: ConversionWarning[];
  preserveSource: boolean;
}

const simpleVowels = new Set(['a', 'e', 'i', 'o', 'u']);
const weakVowels = new Set(['i', 'u']);
const risingVowels: Record<string, VowelPhoneme> = {
  ia: 'ya', ie: 'ye', io: 'yo', iu: 'yu', ua: 'wa', ue: 'we', ui: 'wi'
};
const validOnsetClusters = new Set([
  'p+r', 'b+r', 't+r', 'd+r', 'k+r', 'g+r', 'f+r',
  'p+l', 'b+l', 'k+l', 'g+l', 'f+l'
]);

function baseLetter(character: string): string {
  if (character === 'ñ' || character === 'Ñ') return 'ñ';
  return character.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function isAccented(character: string): boolean {
  return /[áéíóúÁÉÍÓÚ]/u.test(character);
}

function phonemeLabel(token: PhonemeToken): string {
  return token.phoneme;
}

function token(
  phoneme: PhonemeToken['phoneme'],
  kind: PhonemeToken['kind'],
  source: string,
  sourceIndex: number,
  rule: string,
  accented = false
): PhonemeToken {
  return { phoneme, kind, source, sourceIndex, rule, ...(accented ? { accented: true } : {}) };
}

function scanSpanishWord(word: string, config: OrthographyConfig) {
  const characters = Array.from(word.toLocaleLowerCase('es'));
  const plain = characters.map(baseLetter).join('');
  const mexicoException = plain.startsWith('mexic');
  const phonemes: PhonemeToken[] = [];
  const rules = new Set<string>();
  const warnings: ConversionWarning[] = [];
  let preserveSource = false;

  const add = (item: PhonemeToken) => {
    phonemes.push(item);
    rules.add(item.rule);
  };

  for (let index = 0; index < characters.length;) {
    const current = characters[index];
    const currentBase = baseLetter(current);
    const next = characters[index + 1];
    const nextBase = next ? baseLetter(next) : '';
    const after = characters[index + 2];
    const afterBase = after ? baseLetter(after) : '';

    if (currentBase === 'c' && nextBase === 'h') {
      add(token('ch', 'consonant', current + next, index, 'spelling.ch'));
      index += 2;
      continue;
    }
    if (currentBase === 'l' && nextBase === 'l') {
      add(token('y', 'consonant', current + next, index, 'spelling.ll-yeismo'));
      index += 2;
      continue;
    }
    if (currentBase === 'r' && nextBase === 'r') {
      add(token('rr', 'consonant', current + next, index, 'spelling.rr-trill'));
      index += 2;
      continue;
    }
    if (currentBase === 'g' && next?.normalize('NFD').includes('\u0308') && ['e', 'i'].includes(afterBase)) {
      add(token('g', 'consonant', current, index, 'spelling.gue-diaeresis'));
      add(token(afterBase === 'e' ? 'we' : 'wi', 'vowel', next + after, index + 1, 'spelling.gue-diaeresis', isAccented(after)));
      index += 3;
      continue;
    }
    if (currentBase === 'g' && nextBase === 'u' && ['e', 'i'].includes(afterBase)) {
      add(token('g', 'consonant', current, index, 'spelling.gue-silent-u'));
      add(token(afterBase as VowelPhoneme, 'vowel', after, index + 2, 'spelling.gue-silent-u', isAccented(after)));
      index += 3;
      continue;
    }
    if (currentBase === 'q' && nextBase === 'u' && ['e', 'i'].includes(afterBase)) {
      add(token('k', 'consonant', current + next, index, 'spelling.qu-silent-u'));
      add(token(afterBase as VowelPhoneme, 'vowel', after, index + 2, 'spelling.qu-silent-u', isAccented(after)));
      index += 3;
      continue;
    }

    if (simpleVowels.has(currentBase)) {
      add(token(currentBase as VowelPhoneme, 'vowel', current, index, 'spelling.vowel', isAccented(current)));
      index += 1;
      continue;
    }

    if (currentBase === 'h') {
      rules.add('spelling.h-silent');
      index += 1;
      continue;
    }
    if (currentBase === 'b' || currentBase === 'v') {
      add(token('b', 'consonant', current, index, 'spelling.b-v-merge'));
      index += 1;
      continue;
    }
    if (currentBase === 'c') {
      const soft = ['e', 'i'].includes(nextBase);
      add(token(
        soft && config.thetaActive ? 'theta' : soft ? 's' : 'k',
        'consonant', current, index,
        soft ? (config.thetaActive ? 'spelling.soft-c-distincion' : 'spelling.soft-c-seseo') : 'spelling.hard-c'
      ));
      index += 1;
      continue;
    }
    if (currentBase === 'g') {
      const soft = ['e', 'i'].includes(nextBase);
      add(token(soft ? 'x' : 'g', 'consonant', current, index, soft ? 'spelling.soft-g' : 'spelling.hard-g'));
      index += 1;
      continue;
    }
    if (currentBase === 'j') {
      add(token('x', 'consonant', current, index, 'spelling.j'));
      index += 1;
      continue;
    }
    if (currentBase === 'ñ') {
      add(token('ny', 'consonant', current, index, 'spelling.enye'));
      index += 1;
      continue;
    }
    if (currentBase === 'y') {
      const vowelY = characters.length === 1 || index === characters.length - 1;
      add(token(vowelY ? 'i' : 'y', vowelY ? 'vowel' : 'consonant', current, index, vowelY ? 'spelling.final-y-vowel' : 'spelling.y-yeismo'));
      index += 1;
      continue;
    }
    if (currentBase === 'r') {
      const previous = phonemes.at(-1)?.phoneme;
      const trill = index === 0 || previous === 'n' || previous === 'l' || previous === 's';
      add(token(trill ? 'rr' : 'r', 'consonant', current, index, trill ? 'spelling.r-trill-context' : 'spelling.r-tap'));
      index += 1;
      continue;
    }
    if (currentBase === 'x') {
      if (mexicoException) {
        add(token('x', 'consonant', current, index, 'exception.mexic-x'));
      } else {
        add(token('k', 'consonant', current, index, 'spelling.x-ks'));
        add(token('s', 'consonant', current, index, 'spelling.x-ks'));
      }
      index += 1;
      continue;
    }
    if (currentBase === 'z') {
      add(token(config.thetaActive ? 'theta' : 's', 'consonant', current, index, config.thetaActive ? 'spelling.z-distincion' : 'spelling.z-seseo'));
      index += 1;
      continue;
    }

    const direct = new Set(['p', 't', 'd', 'k', 'f', 's', 'm', 'n', 'l']);
    if (direct.has(currentBase)) {
      add(token(currentBase as PhonemeToken['phoneme'], 'consonant', current, index, 'spelling.direct-consonant'));
      index += 1;
      continue;
    }

    preserveSource = true;
    warnings.push({
      code: 'unsupported-letter', category: 'unsupported', rule: 'normalization.unsupported-letter',
      message: `“${current}” has no v0.1 Spanish normalization rule and was preserved.`, source: current
    });
    index += 1;
  }

  if (/\p{Lu}/u.test(word)) {
    warnings.push({
      code: 'case-not-reversible', category: 'case-loss', rule: 'normalization.case-folding',
      message: 'Hangul has no Latin case; uppercase information is not recoverable.', source: word
    });
  }

  return { phonemes, rules, warnings, preserveSource };
}

function mergeRisingDiphthongs(tokens: PhonemeToken[], warnings: ConversionWarning[]) {
  const merged: PhonemeToken[] = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const current = tokens[index];
    const next = tokens[index + 1];
    if (current.kind === 'vowel' && next?.kind === 'vowel') {
      const pair = `${current.phoneme}${next.phoneme}`;
      const composite = risingVowels[pair];
      const accentedWeak = Boolean(current.accented) || (weakVowels.has(next.phoneme) && Boolean(next.accented));
      if (composite && !accentedWeak) {
        merged.push({
          phoneme: composite,
          kind: 'vowel',
          source: current.source + next.source,
          sourceIndex: current.sourceIndex,
          rule: 'syllabification.rising-diphthong',
          ...(current.accented || next.accented ? { accented: true } : {})
        });
        index += 1;
        continue;
      }
      if (composite && accentedWeak) {
        warnings.push({
          code: 'accented-weak-hiatus', category: 'normalization', rule: 'syllabification.accented-weak-hiatus',
          message: `Accented weak vowel in “${current.source + next.source}” breaks the rising diphthong.`
        });
      } else if (['a', 'e', 'o'].includes(current.phoneme) && weakVowels.has(next.phoneme)) {
        warnings.push({
          code: 'falling-diphthong-ambiguity', category: 'ambiguity', rule: 'syllabification.falling-diphthong-unresolved',
          message: `“${current.source + next.source}” may be a falling diphthong or hiatus; v0.1 keeps separate blocks.`
        });
      }
    }
    merged.push(current);
  }
  return merged;
}

function syllabify(tokens: PhonemeToken[], word: string): SpanishSyllable[] {
  const vowelIndexes = tokens
    .map((item, index) => item.kind === 'vowel' ? index : -1)
    .filter((index) => index >= 0);
  if (vowelIndexes.length === 0) return [];

  const onsets: PhonemeToken[][] = vowelIndexes.map(() => []);
  const codas: PhonemeToken[][] = vowelIndexes.map(() => []);
  onsets[0] = tokens.slice(0, vowelIndexes[0]);

  for (let index = 0; index < vowelIndexes.length - 1; index += 1) {
    const cluster = tokens.slice(vowelIndexes[index] + 1, vowelIndexes[index + 1]);
    const finalPair = cluster.slice(-2).map(phonemeLabel).join('+');
    const onsetLength = cluster.length === 0 ? 0 : cluster.length >= 2 && validOnsetClusters.has(finalPair) ? 2 : 1;
    codas[index] = cluster.slice(0, cluster.length - onsetLength);
    onsets[index + 1] = cluster.slice(cluster.length - onsetLength);
  }
  codas[codas.length - 1] = tokens.slice(vowelIndexes.at(-1)! + 1);

  const explicitStress = vowelIndexes.findIndex((tokenIndex) => Boolean(tokens[tokenIndex].accented));
  const finalLetter = baseLetter(Array.from(word).at(-1) ?? '');
  const defaultStress = vowelIndexes.length === 1
    ? 0
    : ['a', 'e', 'i', 'o', 'u', 'n', 's'].includes(finalLetter)
      ? vowelIndexes.length - 2
      : vowelIndexes.length - 1;
  const lexicalStress = explicitStress >= 0 ? explicitStress : defaultStress;
  const markerNeeded = explicitStress >= 0 && explicitStress !== defaultStress;

  return vowelIndexes.map((tokenIndex, index) => ({
    index,
    onset: onsets[index],
    nucleus: tokens[tokenIndex],
    coda: codas[index],
    stressed: index === lexicalStress,
    explicitStress: markerNeeded && index === lexicalStress
  }));
}

export function analyzeSpanishWord(word: string, config: OrthographyConfig): WordPhonology {
  const scanned = scanSpanishWord(word, config);
  const warnings = [...scanned.warnings];
  const phonemes = mergeRisingDiphthongs(scanned.phonemes, warnings);
  const syllables = syllabify(phonemes, word);
  return {
    normalized: phonemes.map((item) => item.phoneme).join(' '),
    phonemes,
    syllables,
    rules: [...scanned.rules, ...(phonemes.some((item) => item.rule === 'syllabification.rising-diphthong') ? ['syllabification.rising-diphthong'] : [])],
    warnings,
    preserveSource: scanned.preserveSource || syllables.length === 0
  };
}
