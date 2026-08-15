import { describe, expect, it } from 'vitest';
import {
  analyzeSpanish,
  cloneConfig,
  composeHangul,
  decomposeHangul,
  DEFAULT_ORTHOGRAPHY,
  espangulToSpanish,
  spanishToEspangul,
  validateOrthographyConfig
} from './index';
import { consonantOrder, vowelOrder } from '$lib/data/mappings';

const toEspangul = (text: string) => spanishToEspangul(text, DEFAULT_ORTHOGRAPHY).output;
const toSpanish = (text: string) => espangulToSpanish(text, DEFAULT_ORTHOGRAPHY).output;

describe('v0.1 inventory and Hangul composition', () => {
  it('defines every required default vowel and consonant mapping', () => {
    expect(vowelOrder.map((item) => DEFAULT_ORTHOGRAPHY.vowels[item])).toEqual([
      'ㅏ', 'ㅔ', 'ㅣ', 'ㅗ', 'ㅜ', 'ㅑ', 'ㅖ', 'ㅛ', 'ㅠ', 'ㅘ', 'ㅞ', 'ㅟ'
    ]);
    expect(consonantOrder.map((item) => DEFAULT_ORTHOGRAPHY.consonants[item])).toEqual([
      'ㅍ', 'ㅂ', 'ㅌ', 'ㄷ', 'ㅋ', 'ㄱ', 'ㅃ', 'ㅅ', 'ㅎ', 'ㅊ', 'ㅁ', 'ㄴ', 'ㄸ', 'ㄹ',
      'ㅈ', 'ㅉ', 'ㄲ', 'ㅆ'
    ]);
    for (const phoneme of vowelOrder) {
      expect(composeHangul({ onset: 'ㅇ', vowel: DEFAULT_ORTHOGRAPHY.vowels[phoneme] })).toBeDefined();
    }
    for (const phoneme of consonantOrder) {
      expect(composeHangul({ onset: DEFAULT_ORTHOGRAPHY.consonants[phoneme], vowel: 'ㅏ' })).toBeDefined();
    }
  });

  it('composes and decomposes modern L/V/T blocks', () => {
    expect(composeHangul({ onset: 'ㅍ', vowel: 'ㅔ' })).toBe('페');
    expect(composeHangul({ onset: 'ㅇ', vowel: 'ㅔ', coda: 'ㅅ' })).toBe('엣');
    expect(decomposeHangul('페엣')).toMatchObject([
      { character: '페', onset: 'ㅍ', vowel: 'ㅔ' },
      { character: '엣', onset: 'ㅇ', vowel: 'ㅔ', coda: 'ㅅ' }
    ]);
  });

  it('emits NFC precomposed Hangul and zero onsets', () => {
    const output = toEspangul('o');
    expect(output).toBe('오');
    expect(output).toBe(output.normalize('NFC'));
    expect(Array.from(output)).toHaveLength(1);
  });

  it('uses legal codas and silent support vowels for clusters', () => {
    expect(toEspangul('sol')).toBe('솔');
    expect(toEspangul('pla')).toBe('프라');
    expect(decomposeHangul('프')[0]).toMatchObject({ onset: 'ㅍ', vowel: 'ㅡ', structural: 'support' });
  });
});

describe('Spanish normalization and conversion', () => {
  it.each([
    ['pelo', '페로'],
    ['pero', '페조'],
    ['perro', '페쪼'],
    ['papa', '파파'],
    ['papá', "파'파"],
    ['México', "'메히코"],
    ['mañana', '마따나'],
    ['hola', '오라'],
    ['casa', '카사'],
    ['cena', '세나'],
    ['queso', '케소'],
    ['gente', '헨테'],
    ['guitarra', '기타짜'],
    ['rata', '짜타'],
    ['español', '엣파똘'],
    ['quiero', '켸조']
  ])('locks %s → %s', (spanish, espangul) => {
    expect(toEspangul(spanish)).toBe(espangul);
  });

  it('handles silent h and merges b/v', () => {
    expect(toEspangul('ola hola')).toBe('오라 오라');
    expect(toEspangul('baca vaca')).toBe('바카 바카');
  });

  it('handles hard/soft c and g', () => {
    expect(toEspangul('caco ceci gago gigi')).toBe('카코 세시 가고 히히');
  });

  it('handles qu, gue/gui, and güe/güi', () => {
    expect(toEspangul('que gui güe güi')).toBe('케 기 궤 귀');
  });

  it('distinguishes consonantal and vowel y', () => {
    expect(toEspangul('ya y hoy')).toBe('까 이 오이');
  });

  it('distinguishes tap and trill r contexts', () => {
    expect(toEspangul('ara arra rata honra alrededor')).toBe('아자 아짜 짜타 온짜 알쩨데돚');
  });

  it('uses /ks/ for default x and /x/ for the mexic- exception', () => {
    expect(toEspangul('taxi México mexicano')).toBe("탘시 '메히코 메히카노");
  });

  it('composes rising diphthongs and breaks them for accented weak vowels', () => {
    expect(toEspangul('ia ie io iu ua ue ui')).toBe('야 예 요 유 와 웨 위');
    expect(toEspangul('día púa')).toBe('디아 푸아');
    expect(analyzeSpanish('día', DEFAULT_ORTHOGRAPHY).warnings.some((item) => item.code === 'accented-weak-hiatus')).toBe(true);
  });

  it('reports unresolved falling diphthongs instead of hiding them', () => {
    expect(analyzeSpanish('aire', DEFAULT_ORTHOGRAPHY).warnings.some((item) => item.code === 'falling-diphthong-ambiguity')).toBe(true);
  });

  it('uses only ASCII apostrophes for exceptional stress', () => {
    expect(toEspangul('papa papá México')).toBe("파파 파'파 '메히코");
    expect(toEspangul('papá')).not.toContain('’');
  });

  it('preserves punctuation, whitespace, emoji, URLs, and unsupported characters', () => {
    const source = '¡Hola, mundo!\n💬 42 λ https://example.com/x';
    const output = toEspangul(source);
    expect(output).toContain('¡오라, 문도!\n💬 42 λ');
    expect(output).toContain('https://example.com/x');
  });
});

describe('reverse canonical reading', () => {
  it.each([
    ['페조', 'pero'],
    ['페쪼', 'perro'],
    ['오라', 'ola'],
    ["'메히코", 'méjiko']
  ])('reads %s as %s', (espangul, reading) => {
    expect(toSpanish(espangul)).toBe(reading);
  });

  it('removes zero onsets and structural eu while retaining consonants', () => {
    expect(toSpanish('오')).toBe('o');
    expect(toSpanish('프라')).toBe('pla');
  });

  it('restores acute accents that make weak-vowel hiatus readable', () => {
    expect(toSpanish('디아 푸아')).toBe('día púa');
  });
});

describe('custom, data-driven configurations', () => {
  it('changes conversion without modifying converter code', () => {
    const custom = cloneConfig(DEFAULT_ORTHOGRAPHY);
    custom.consonants.f = 'ㅍ';
    expect(spanishToEspangul('fama', custom).output).toBe('파마');
  });

  it('allows collisions and reports deterministic reverse ambiguity', () => {
    const custom = cloneConfig(DEFAULT_ORTHOGRAPHY);
    custom.consonants.f = 'ㅍ';
    const validation = validateOrthographyConfig(custom);
    expect(validation.valid).toBe(true);
    expect(validation.collisions).toContainEqual({ jamo: 'ㅍ', phonemes: ['p', 'f'] });
    const reverse = espangulToSpanish('파', custom);
    expect(reverse.output).toBe('pa');
    expect(reverse.warnings.some((item) => item.code === 'mapping-collision')).toBe(true);
  });

  it('rejects archaic or non-keyboard jamo', () => {
    const custom = cloneConfig(DEFAULT_ORTHOGRAPHY);
    custom.consonants.f = 'ᄫ';
    expect(validateOrthographyConfig(custom).valid).toBe(false);
  });
});
