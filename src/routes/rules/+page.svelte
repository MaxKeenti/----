<script lang="ts">
  import PageHeader from '$lib/components/PageHeader.svelte';
  import { blockRules, normalizationRules, type LocalizedText } from '$lib/data/content';
  import { consonantLabels, consonantOrder, vowelLabels, vowelOrder } from '$lib/data/mappings';
  import * as m from '$lib/paraglide/messages.js';
  import { getLocale } from '$lib/paraglide/runtime.js';
  import { appState } from '$lib/state/app.svelte';
  const locale = getLocale() as 'es' | 'en';
  const t = (value: LocalizedText) => value[locale];
</script>

<svelte:head><title>{m.page_rules_title()} · Espangul</title></svelte:head>
<main id="main-content">
  <PageHeader title={m.page_rules_title()} intro={m.page_rules_intro()} />
  <div class="shell page-content reference-grid">
    <section class="reference-section"><h2 class="subheading">{m.rules_vowels()}</h2><table class="mapping-table"><thead><tr><th>{m.rules_value()}</th><th>{m.rules_symbol()}</th></tr></thead><tbody>{#each vowelOrder as phoneme}<tr><td>{vowelLabels[phoneme]}</td><td>{appState.config.vowels[phoneme]}</td></tr>{/each}</tbody></table></section>
    <section class="reference-section"><h2 class="subheading">{m.rules_consonants()}</h2><table class="mapping-table"><thead><tr><th>{m.rules_value()}</th><th>{m.rules_symbol()}</th></tr></thead><tbody>{#each consonantOrder as phoneme}<tr><td>{consonantLabels[phoneme]} {#if phoneme === 'theta'}<span class="badge accent">{appState.config.thetaActive ? m.rules_experimental() : m.status_inactive()}</span>{/if}</td><td>{appState.config.consonants[phoneme]}</td></tr>{/each}</tbody></table></section>
    <section class="reference-section"><h2 class="subheading">{m.rules_spelling()}</h2><ul class="rule-list">{#each normalizationRules as rule}<li>{t(rule)}</li>{/each}</ul></section>
    <section class="reference-section"><h2 class="subheading">{m.rules_blocks()}</h2><ul class="rule-list">{#each blockRules as rule}<li>{t(rule)}</li>{/each}</ul></section>
    <section class="reference-section full"><h2 class="subheading">{m.rules_stress()} &amp; {m.rules_reverse()}</h2><ul class="rule-list"><li>papa → 파파; papá → 파'파; México → '메히코</li><li>{m.converter_reverse_note()}</li><li>페조 → pero · 페쪼 → perro · 오라 → ola · '메히코 → méjiko</li></ul></section>
  </div>
</main>
