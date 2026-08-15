# Espangul v0.1 — normative experimental specification

Status: experimental, version 0.1. This document defines the behavior implemented by the Espangul converter. It is not a claim of linguistic finality and does not define Korean pronunciation.

## 1. Scope and principles

Espangul is a phonemic writing experiment for Mexican/Latin American Spanish. It uses only keyboard-typeable compatibility jamo in its data model and emits modern, precomposed Hangul syllables normalized to Unicode NFC.

The Hangul signs have Espangul values. Their Korean values are irrelevant. For example, Espangul ㅈ represents the Spanish tap /ɾ/, while ㅉ represents the Spanish trill /r/: `/ɾa/ → 자`, `/ra/ → 짜`.

The normative pipeline is:

`Spanish text → token segmentation → spelling normalization → phoneme tokens → stress and syllabification → Espangul blocks → NFC Hangul`

Punctuation, whitespace, paragraph breaks, numbers, emoji, URLs, and characters outside the supported Spanish spelling inventory pass through unchanged.

## 2. Inventory

### Vowels

| Spanish value | Jamo |
| --- | --- |
| a | ㅏ |
| e | ㅔ |
| i | ㅣ |
| o | ㅗ |
| u | ㅜ |
| ya / ia̯ | ㅑ |
| ye / ie̯ | ㅖ |
| yo / io̯ | ㅛ |
| yu / iu̯ | ㅠ |
| wa / ua̯ | ㅘ |
| we / ue̯ | ㅞ |
| wi / ui̯ | ㅟ |

### Consonants

| Spanish value | Jamo |
| --- | --- |
| p | ㅍ |
| b, v | ㅂ |
| t | ㅌ |
| d | ㄷ |
| k, hard c, qu | ㅋ |
| g | ㄱ |
| f | ㅃ |
| s, soft c, z under seseo | ㅅ |
| /x/: j, soft g | ㅎ |
| ch | ㅊ |
| m | ㅁ |
| n | ㄴ |
| ñ /ɲ/ | ㄸ |
| l | ㄹ |
| tap r /ɾ/ | ㅈ |
| trill r /r/ | ㅉ |
| consonantal y and ll /ʝ/ | ㄲ |

The experimental distinción profile activates /θ/ and provisionally assigns it ㅆ. This is not part of the default v0.1 inventory.

## 3. Spanish spelling normalization

Rules are applied longest-first. The sequences `ch`, `ll`, and `rr` are recognized before single letters.

- `h` is silent.
- `b` and `v` merge as /b/.
- `ca/co/cu` use /k/. Under the default seseo profile, `ce/ci` use /s/.
- `qu` before `e/i` uses /k/; its `u` is silent.
- `ga/go/gu` use /g/. `ge/gi` use /x/.
- `gue/gui` use /g/ plus `e/i`; their `u` is silent.
- `güe/güi` retain the pronounced /w/ glide and use `we/wi`.
- `j` uses /x/.
- `ñ` remains /ɲ/.
- `ll` and consonantal `y` merge as /ʝ/ (yeísmo).
- Word-final `y`, including the standalone conjunction `y`, is vowel /i/.
- `rr` is a trill. Single `r` is a trill word-initially and after /n/, /l/, or /s/. Other single `r`, including the second consonant in `pr/br/tr/dr/kr/gr/fr`, is a tap.
- Default `x` is /ks/.
- The explicit lexical exception class `mexic-` gives the `x` of `México`, `mexicano`, and transparent derivatives the value /x/.

Accents are retained until stress and vowel grouping are complete. An accented weak vowel breaks a rising-diphthong composition: `día → 디아`. Rising `ia/ie/io/iu` and `ua/ue/ui` use the compound vowels in the inventory. Falling vowel sequences remain separate and generate an ambiguity diagnostic in v0.1.

The optional distinción profile changes soft `c` and `z` from /s/ to /θ/. It is explicitly experimental.

## 4. Syllables and blocks

Spanish consonants between nuclei are maximized into a permitted onset. The permitted two-consonant onset groups are `pr br tr dr kr gr fr pl bl kl gl fl`. Other intervening consonants close the preceding syllable before the next onset.

- A vowel-initial syllable uses silent onset carrier ㅇ: `o → 오`.
- A legal modern Hangul final matching the configured consonant occupies jongseong: `es → 엣`, `sol → 솔`.
- An onset cluster is serialized into one or more blocks. Every consonant before the final onset consonant gets a support block with silent ㅡ: `/pla/ → 프라`.
- A coda that cannot occupy modern jongseong gets its own onset block with silent ㅡ.
- ㅡ is structural and always silent in v0.1. The reverse converter deletes it but retains the onset consonant.
- The composer uses the algorithmic modern L/V/T tables. It never emits archaic jamo, private-use characters, custom combining marks, or decomposed Hangul when composition is possible.

## 5. Stress

Stress is computed before Spanish acute accents are removed.

- A word ending in a vowel, `n`, or `s` defaults to penultimate stress.
- A word ending in another consonant defaults to final stress.
- An ASCII apostrophe U+0027 is inserted immediately before the first Espangul block of the stressed syllable only when lexical stress differs from the default.
- U+2019 is never a stress marker.

Normative examples: `papa → 파파`, `papá → 파'파`, `México → '메히코`.

## 6. Reverse reading

The reverse result is a **normalized Spanish reading**, not a reconstruction of conventional spelling. Structural ㅇ and ㅡ are removed. Configured L/V/T values are recovered and written with deterministic canonical spellings:

`b, k, s, j, y, ñ, r, rr` (plus the other direct phonemic spellings).

An explicit Espangul stress apostrophe becomes an acute accent on the recoverable vowel nucleus when possible.

Normative examples:

- `페조 → pero`
- `페쪼 → perro`
- `오라 → ola`, not reconstructed `hola`
- `'메히코 → méjiko`, not reconstructed `México`

If multiple phonemes share a configured jamo, reverse conversion chooses the first value in the normative inventory order and attaches a `config.unique-reverse-value` collision warning.

## 7. Configuration contract

Every public pipeline entry accepts an `OrthographyConfig`. The v0.1 configuration contains a schema version, profile identity, dialect mode, consonant table, vowel table, and /θ/ activation flag. There is no hidden global mapping in the core converter.

Configuration validation requires modern keyboard-typeable compatibility jamo. Collisions are warnings, not errors. This makes the Orthography Lab useful for studying mergers without making their reverse reading appear lossless.

## 8. Locked acceptance corpus

| Spanish | Espangul |
| --- | --- |
| pelo | 페로 |
| pero | 페조 |
| perro | 페쪼 |
| papa | 파파 |
| papá | 파'파 |
| México | '메히코 |
| mañana | 마따나 |
| hola | 오라 |
| casa | 카사 |
| cena | 세나 |
| queso | 케소 |
| gente | 헨테 |
| guitarra | 기타짜 |
| rata | 짜타 |
| español | 엣파똘 |
| quiero | 켸조 |

Known limitations and observed behavior are recorded in [`V0.1_FINDINGS.md`](./V0.1_FINDINGS.md).
