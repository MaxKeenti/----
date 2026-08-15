export type TextToken = { kind: 'word' | 'other' | 'url'; value: string };

const SPANISH_LETTER = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]$/u;

export function tokenizeText(text: string): TextToken[] {
  const characters = Array.from(text);
  const tokens: TextToken[] = [];
  let index = 0;

  while (index < characters.length) {
    const remaining = characters.slice(index).join('');
    if (/^https?:\/\//iu.test(remaining)) {
      let end = index;
      while (end < characters.length && !/^\s$/u.test(characters[end])) end += 1;
      tokens.push({ kind: 'url', value: characters.slice(index, end).join('') });
      index = end;
      continue;
    }

    const kind = SPANISH_LETTER.test(characters[index]) ? 'word' : 'other';
    let end = index + 1;
    while (
      end < characters.length &&
      (kind === 'word') === SPANISH_LETTER.test(characters[end])
    ) end += 1;
    tokens.push({ kind, value: characters.slice(index, end).join('') });
    index = end;
  }
  return tokens;
}
