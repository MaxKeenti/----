export type ConsonantPhoneme =
  | 'p'
  | 'b'
  | 't'
  | 'd'
  | 'k'
  | 'g'
  | 'f'
  | 's'
  | 'x'
  | 'ch'
  | 'm'
  | 'n'
  | 'ny'
  | 'l'
  | 'r'
  | 'rr'
  | 'y'
  | 'theta';

export type VowelPhoneme =
  | 'a'
  | 'e'
  | 'i'
  | 'o'
  | 'u'
  | 'ya'
  | 'ye'
  | 'yo'
  | 'yu'
  | 'wa'
  | 'we'
  | 'wi';

export type Phoneme = ConsonantPhoneme | VowelPhoneme;

export interface OrthographyConfig {
  schemaVersion: 1;
  id: string;
  name: string;
  dialect: 'seseo' | 'distincion';
  consonants: Record<ConsonantPhoneme, string>;
  vowels: Record<VowelPhoneme, string>;
  thetaActive: boolean;
}

export interface PhonemeToken {
  phoneme: Phoneme;
  kind: 'consonant' | 'vowel';
  source: string;
  sourceIndex: number;
  accented?: boolean;
  rule: string;
}

export interface SpanishSyllable {
  index: number;
  onset: PhonemeToken[];
  nucleus: PhonemeToken;
  coda: PhonemeToken[];
  stressed: boolean;
  explicitStress: boolean;
}

export interface HangulBlock {
  onset: string;
  vowel: string;
  coda?: string;
  structural?: 'support';
  silentOnset?: boolean;
  syllableIndex?: number;
}

export interface DecomposedHangulBlock extends HangulBlock {
  character: string;
  codePointIndex: number;
}

export type WarningCategory =
  | 'ambiguity'
  | 'unsupported'
  | 'stress'
  | 'dialect'
  | 'normalization'
  | 'collision'
  | 'case-loss';

export interface ConversionWarning {
  code: string;
  category: WarningCategory;
  rule: string;
  message: string;
  source?: string;
}

export interface BlockTrace {
  block: HangulBlock;
  character: string;
  stressBefore: boolean;
}

export interface ConversionTrace {
  source: string;
  normalized: string;
  phonemes: PhonemeToken[];
  syllables: SpanishSyllable[];
  blocks: BlockTrace[];
  output: string;
  rules: string[];
  warnings: ConversionWarning[];
}

export interface ConversionResult {
  output: string;
  warnings: ConversionWarning[];
  traces: ConversionTrace[];
}

export interface ConfigValidation {
  valid: boolean;
  errors: ConversionWarning[];
  warnings: ConversionWarning[];
  collisions: Array<{ jamo: string; phonemes: Phoneme[] }>;
}
