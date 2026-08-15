export interface LocalizedText { es: string; en: string }

export interface Lesson {
  id: string;
  number: number;
  title: LocalizedText;
  explanation: LocalizedText;
  examples: Array<{ spanish: string; espangul: string; note: LocalizedText }>;
  challenge: { prompt: LocalizedText; spanish: string; answer: string };
}

export const lessons: Lesson[] = [
  {
    id: 'vowels', number: 1,
    title: { es: 'Cinco vocales', en: 'Five vowels' },
    explanation: { es: 'Las vocales españolas ocupan el centro del bloque. Si una sílaba empieza con vocal, ㅇ sostiene el bloque sin añadir sonido.', en: 'Spanish vowels sit at the center of the block. When a syllable begins with a vowel, ㅇ holds the block without adding sound.' },
    examples: [
      { spanish: 'a · e · i · o · u', espangul: '아 · 에 · 이 · 오 · 우', note: { es: 'ㅇ es silenciosa aquí.', en: 'ㅇ is silent here.' } },
      { spanish: 'ola', espangul: '오라', note: { es: 'La h de hola no se representa.', en: 'The h in hola is not represented.' } }
    ],
    challenge: { prompt: { es: 'Escribe “o” en Espangul.', en: 'Write “o” in Espangul.' }, spanish: 'o', answer: '오' }
  },
  {
    id: 'basic-consonants', number: 2,
    title: { es: 'Consonantes básicas', en: 'Basic consonants' },
    explanation: { es: 'El signo inicial da la consonante española: ㅍ=/p/, ㅂ=/b/, ㅌ=/t/, ㄷ=/d/, ㅋ=/k/, ㄱ=/g/. Su sonido coreano no interviene.', en: 'The initial sign supplies the Spanish consonant: ㅍ=/p/, ㅂ=/b/, ㅌ=/t/, ㄷ=/d/, ㅋ=/k/, ㄱ=/g/. Its Korean sound is irrelevant.' },
    examples: [
      { spanish: 'papa', espangul: '파파', note: { es: 'ㅍ + ㅏ = 파.', en: 'ㅍ + ㅏ = 파.' } },
      { spanish: 'casa', espangul: '카사', note: { es: 'La c fuerte representa /k/.', en: 'Hard c represents /k/.' } }
    ],
    challenge: { prompt: { es: 'Convierte “papa”.', en: 'Convert “papa”.' }, spanish: 'papa', answer: '파파' }
  },
  {
    id: 'liquids', number: 3,
    title: { es: 'l, r suave y rr fuerte', en: 'l, tap r, and trill rr' },
    explanation: { es: 'ㄹ es /l/, ㅈ es el toque /ɾ/ y ㅉ es la vibrante /r/. Una r al inicio de palabra también es vibrante.', en: 'ㄹ is /l/, ㅈ is the tap /ɾ/, and ㅉ is the trill /r/. Word-initial r is also a trill.' },
    examples: [
      { spanish: 'pelo', espangul: '페로', note: { es: '/l/ → ㄹ', en: '/l/ → ㄹ' } },
      { spanish: 'pero · perro', espangul: '페조 · 페쪼', note: { es: 'Una diferencia visible y fonémica.', en: 'A visible phonemic contrast.' } }
    ],
    challenge: { prompt: { es: 'Convierte “perro”.', en: 'Convert “perro”.' }, spanish: 'perro', answer: '페쪼' }
  },
  {
    id: 'enye', number: 4,
    title: { es: 'La ñ', en: 'The ñ' },
    explanation: { es: 'La nasal palatal /ɲ/ recibe ㄸ. Es un valor Espangul propio, sin relación con la lectura coreana.', en: 'The palatal nasal /ɲ/ uses ㄸ. This is an Espangul value unrelated to the Korean reading.' },
    examples: [
      { spanish: 'mañana', espangul: '마따나', note: { es: 'ñ + a → 따.', en: 'ñ + a → 따.' } },
      { spanish: 'español', espangul: '엣파똘', note: { es: 'La l final cabe como coda.', en: 'Final l fits as a coda.' } }
    ],
    challenge: { prompt: { es: 'Convierte “mañana”.', en: 'Convert “mañana”.' }, spanish: 'mañana', answer: '마따나' }
  },
  {
    id: 'normalization', number: 5,
    title: { es: 'Normalización de la escritura', en: 'Spelling normalization' },
    explanation: { es: 'Espangul sigue sonidos: h desaparece, b/v convergen, ce/ci usan /s/, ge/gi y j usan /x/, y ll/y convergen.', en: 'Espangul follows sounds: h disappears, b/v merge, ce/ci use /s/, ge/gi and j use /x/, and ll/y merge.' },
    examples: [
      { spanish: 'hola', espangul: '오라', note: { es: 'No conserva la h histórica.', en: 'It does not retain historical h.' } },
      { spanish: 'queso · gente', espangul: '케소 · 헨테', note: { es: 'qu y g suave se normalizan primero.', en: 'qu and soft g normalize first.' } }
    ],
    challenge: { prompt: { es: 'Convierte “queso”.', en: 'Convert “queso”.' }, spanish: 'queso', answer: '케소' }
  },
  {
    id: 'clusters', number: 6,
    title: { es: 'Grupos y ㅡ silenciosa', en: 'Clusters and silent ㅡ' },
    explanation: { es: 'Hangul permite un solo inicio por bloque. En /pla/, la primera consonante usa un bloque de apoyo con ㅡ silenciosa: 프라.', en: 'Hangul allows one onset per block. In /pla/, the first consonant uses a support block with silent ㅡ: 프라.' },
    examples: [
      { spanish: 'pla', espangul: '프라', note: { es: '프 aporta /p/, no /peu/.', en: '프 contributes /p/, not /peu/.' } },
      { spanish: 'es', espangul: '엣', note: { es: 'Una coda legal comparte bloque.', en: 'A legal coda shares the block.' } }
    ],
    challenge: { prompt: { es: 'Convierte “pla”.', en: 'Convert “pla”.' }, spanish: 'pla', answer: '프라' }
  },
  {
    id: 'diphthongs', number: 7,
    title: { es: 'Diptongos e hiatos', en: 'Diphthongs and hiatus' },
    explanation: { es: 'ia/ie/io y ua/ue/ui crecientes tienen vocales compuestas. Una vocal débil acentuada rompe la unión; los diptongos decrecientes siguen marcados como ambiguos.', en: 'Rising ia/ie/io and ua/ue/ui use compound vowels. An accented weak vowel breaks the pair; falling diphthongs remain flagged as ambiguous.' },
    examples: [
      { spanish: 'quiero', espangul: '켸조', note: { es: 'ie → ㅖ.', en: 'ie → ㅖ.' } },
      { spanish: 'día', espangul: '디아', note: { es: 'í acentuada crea hiato.', en: 'Accented í creates hiatus.' } }
    ],
    challenge: { prompt: { es: 'Convierte “quiero”.', en: 'Convert “quiero”.' }, spanish: 'quiero', answer: '켸조' }
  },
  {
    id: 'stress', number: 8,
    title: { es: 'Acento', en: 'Stress' },
    explanation: { es: "El apóstrofo ASCII va antes del bloque acentuado solo cuando el acento se aparta de la regla española normal.", en: 'The ASCII apostrophe goes before the stressed block only when stress differs from the normal Spanish rule.' },
    examples: [
      { spanish: 'papa · papá', espangul: "파파 · 파'파", note: { es: 'Solo papá necesita marca.', en: 'Only papá needs a marker.' } },
      { spanish: 'México', espangul: "'메히코", note: { es: 'El acento excepcional cae en el primer bloque.', en: 'Exceptional stress falls on the first block.' } }
    ],
    challenge: { prompt: { es: 'Convierte “papá”.', en: 'Convert “papá”.' }, spanish: 'papá', answer: "파'파" }
  }
];

export const normalizationRules: LocalizedText[] = [
  { es: 'Se aplican primero ch, ll y rr.', en: 'ch, ll, and rr apply first.' },
  { es: 'h es silenciosa; b y v comparten /b/.', en: 'h is silent; b and v share /b/.' },
  { es: 'ca/co/cu → /k/; ce/ci → /s/ en seseo.', en: 'ca/co/cu → /k/; ce/ci → /s/ under seseo.' },
  { es: 'qu y gue/gui tienen u silenciosa; güe/güi conservan /w/.', en: 'qu and gue/gui have silent u; güe/güi retain /w/.' },
  { es: 'ge/gi y j → /x/; x normalmente → /ks/.', en: 'ge/gi and j → /x/; x normally → /ks/.' },
  { es: 'y/ll → /ʝ/; y final → /i/.', en: 'y/ll → /ʝ/; final y → /i/.' },
  { es: 'r inicial o tras n/l/s es vibrante; las demás r simples son toques.', en: 'Initial r or r after n/l/s is a trill; other single r is a tap.' }
];

export const blockRules: LocalizedText[] = [
  { es: 'Todo bloque componible se emite como sílaba Hangul moderna precompuesta y NFC.', en: 'Every composable block is emitted as a modern precomposed NFC Hangul syllable.' },
  { es: 'ㅇ sostiene una sílaba inicial vocálica y no suena.', en: 'ㅇ carries a vowel-initial syllable and is silent.' },
  { es: 'ㅡ solo sostiene consonantes adicionales y siempre es silenciosa.', en: 'ㅡ only supports extra consonants and is always silent.' },
  { es: 'Una consonante final legal ocupa jongseong; las demás reciben un bloque de apoyo.', en: 'A legal final consonant occupies jongseong; others receive a support block.' }
];
