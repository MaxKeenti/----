<script lang="ts">
  import * as m from '$lib/paraglide/messages.js';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import { analyzeSpanish } from '$lib/espangul';
  import { appState } from '$lib/state/app.svelte';
  import { warningMessage } from '$lib/i18n/warnings';

  let text = $state('México, quiero aprender español.');
  let analysis = $derived(analyzeSpanish(text, appState.config));
  const phonemeText = (items: typeof analysis.traces[number]['phonemes']) => items.map((item) => `/${item.phoneme}/`).join(' ');
  const syllableText = (trace: typeof analysis.traces[number], index: number) => {
    const syllable = trace.syllables[index];
    return `${syllable.onset.map((item) => item.phoneme).join('')}${syllable.nucleus.phoneme}${syllable.coda.map((item) => item.phoneme).join('')}`;
  };
</script>

<svelte:head><title>{m.page_playground_title()} · Espangul</title></svelte:head>
<main id="main-content">
  <PageHeader title={m.page_playground_title()} intro={m.page_playground_intro()} />
  <div class="shell page-content">
    <div class="analysis-layout">
      <div class="analysis-input">
        <label class="field-label" for="analysis-text">{m.playground_input()}</label>
        <textarea id="analysis-text" class="text-input" bind:value={text}></textarea>
        <div class="legend" aria-label={m.playground_structural()}>
          <span>{m.playground_zero()}</span><span>{m.playground_support()}</span><span>{m.playground_stress()}</span>
        </div>
        {#if analysis.warnings.length}
          <div class="diagnostic-box"><strong>{m.diagnostics()}</strong><ul>{#each analysis.warnings as warning}<li><span class="mono">{warning.rule}</span>: {warningMessage(warning)}</li>{/each}</ul></div>
        {/if}
      </div>
      <section aria-label={m.playground_trace()}>
        {#if analysis.traces.length}
          <div class="trace-list">
            {#each analysis.traces as trace}
              <article class="trace-card">
                <header class="trace-head"><h2>{trace.source}</h2><span class="trace-output">{trace.output}</span></header>
                <div class="trace-row"><div class="trace-label">{m.playground_phonemes()}</div><div class="trace-value mono">{phonemeText(trace.phonemes)}</div></div>
                <div class="trace-row"><div class="trace-label">{m.playground_syllables()}</div><div class="trace-value">{#each trace.syllables as _, index}<span class="syllable">{syllableText(trace, index)}{#if index < trace.syllables.length - 1}<span class="muted">·</span>{/if}</span>{/each}</div></div>
                <div class="trace-row">
                  <div class="trace-label">{m.playground_components()}</div>
                  <div class="trace-value block-list">
                    {#each trace.blocks as item}
                      <span class:structural={item.block.structural === 'support'} class="block-chip">
                        {#if item.stressBefore}<span class="block-character">'</span>{/if}<span class="block-character">{item.character}</span>
                        <span class="jamo-part">L {item.block.onset}</span><span class="jamo-part">V {item.block.vowel}</span><span class="jamo-part">T {item.block.coda ?? '—'}</span>
                      </span>
                    {/each}
                  </div>
                </div>
                <div class="trace-row"><div class="trace-label">{m.diagnostics()}</div><div class="trace-value token-list">{#each trace.rules as rule}<span class="token mono">{rule}</span>{/each}</div></div>
              </article>
            {/each}
          </div>
        {:else}<p class="muted">{m.playground_empty()}</p>{/if}
      </section>
    </div>
  </div>
</main>
