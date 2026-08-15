import type {
  ConsonantPhoneme,
  OrthographyConfig,
  VowelPhoneme
} from '$lib/espangul/types';

export const consonantOrder: ConsonantPhoneme[] = [
  'p', 'b', 't', 'd', 'k', 'g', 'f', 's', 'x', 'ch', 'm', 'n', 'ny', 'l', 'r', 'rr', 'y', 'theta'
];

export const vowelOrder: VowelPhoneme[] = [
  'a', 'e', 'i', 'o', 'u', 'ya', 'ye', 'yo', 'yu', 'wa', 'we', 'wi'
];

export const consonantLabels: Record<ConsonantPhoneme, string> = {
  p: '/p/', b: '/b/ · b/v', t: '/t/', d: '/d/', k: '/k/', g: '/g/', f: '/f/',
  s: '/s/ · s/c/z', x: '/x/ · j/ge/gi', ch: '/tʃ/ · ch', m: '/m/', n: '/n/',
  ny: '/ɲ/ · ñ', l: '/l/', r: '/ɾ/ · r simple', rr: '/r/ · rr', y: '/ʝ/ · y/ll',
  theta: '/θ/ · c/z'
};

export const vowelLabels: Record<VowelPhoneme, string> = {
  a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', ya: 'ya / ia̯', ye: 'ye / ie̯',
  yo: 'yo / io̯', yu: 'yu / iu̯', wa: 'wa / ua̯', we: 'we / ue̯', wi: 'wi / ui̯'
};

export const DEFAULT_ORTHOGRAPHY: OrthographyConfig = {
  schemaVersion: 1,
  id: 'espangul-v0.1-seseo',
  name: 'Espangul v0.1 · seseo mexicano',
  dialect: 'seseo',
  thetaActive: false,
  consonants: {
    p: 'ㅍ', b: 'ㅂ', t: 'ㅌ', d: 'ㄷ', k: 'ㅋ', g: 'ㄱ', f: 'ㅃ', s: 'ㅅ',
    x: 'ㅎ', ch: 'ㅊ', m: 'ㅁ', n: 'ㄴ', ny: 'ㄸ', l: 'ㄹ', r: 'ㅈ', rr: 'ㅉ',
    y: 'ㄲ', theta: 'ㅆ'
  },
  vowels: {
    a: 'ㅏ', e: 'ㅔ', i: 'ㅣ', o: 'ㅗ', u: 'ㅜ', ya: 'ㅑ', ye: 'ㅖ', yo: 'ㅛ',
    yu: 'ㅠ', wa: 'ㅘ', we: 'ㅞ', wi: 'ㅟ'
  }
};

export const DISTINCION_PRESET: OrthographyConfig = {
  ...DEFAULT_ORTHOGRAPHY,
  id: 'espangul-v0.1-distincion-experimental',
  name: 'Distinción experimental',
  dialect: 'distincion',
  thetaActive: true,
  consonants: { ...DEFAULT_ORTHOGRAPHY.consonants }
};

export function cloneConfig(config: OrthographyConfig): OrthographyConfig {
  return {
    ...config,
    consonants: { ...config.consonants },
    vowels: { ...config.vowels }
  };
}
