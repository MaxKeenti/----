import * as m from '$lib/paraglide/messages.js';
import type { ConversionWarning } from '$lib/espangul';

export function warningMessage(warning: ConversionWarning): string {
  switch (warning.code) {
    case 'case-not-reversible': return m.warning_case_loss();
    case 'falling-diphthong-ambiguity': return m.warning_falling();
    case 'accented-weak-hiatus': return m.warning_hiatus();
    case 'mapping-collision': return m.warning_collision();
    case 'unsupported-letter': return m.warning_unsupported();
    default: return warning.message;
  }
}
