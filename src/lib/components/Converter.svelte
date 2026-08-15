<script lang="ts">
  import { Check, Copy, RotateCcw, Trash2 } from '@lucide/svelte';
  import { untrack } from 'svelte';
  import * as m from '$lib/paraglide/messages.js';
  import { espangulToSpanish, spanishToEspangul } from '$lib/espangul';
  import type { ConversionWarning } from '$lib/espangul';
  import { appState } from '$lib/state/app.svelte';
  import { warningMessage } from '$lib/i18n/warnings';

  let { initial = 'Hola, español. Mañana quiero aprender.', showExamples = true }: { initial?: string; showExamples?: boolean } = $props();
  let active = $state<'spanish' | 'espangul'>('spanish');
  let spanish = $state(untrack(() => initial));
  let espangul = $state('');
  let warnings = $state<ConversionWarning[]>([]);
  let toast = $state(false);
  let visibleWarnings = $derived([...new Map(warnings.map((warning) => [warning.code, warning])).values()]);
  const examples = ['Hola', 'español', 'México', 'mañana', 'quiero aprender', 'pero', 'perro', 'pelo'];

  function updateFromSpanish() {
    active = 'spanish';
    const result = spanishToEspangul(spanish, appState.config);
    espangul = result.output;
    warnings = result.warnings;
  }

  function updateFromEspangul() {
    active = 'espangul';
    const result = espangulToSpanish(espangul, appState.config);
    spanish = result.output;
    warnings = result.warnings;
  }

  function swap() {
    if (active === 'spanish') updateFromEspangul();
    else updateFromSpanish();
  }

  function clear() {
    spanish = '';
    espangul = '';
    warnings = [];
    active = 'spanish';
  }

  async function copyOutput() {
    const value = active === 'spanish' ? espangul : spanish;
    await navigator.clipboard.writeText(value);
    toast = true;
    window.setTimeout(() => toast = false, 1800);
  }

  $effect(() => {
    appState.config;
    if (active === 'spanish') updateFromSpanish();
    else updateFromEspangul();
  });
</script>

<section class="converter-wrap" aria-label={m.nav_converter()}>
  <div class="converter-head">
    <div class="live-label"><span class="live-dot"></span>{m.converter_live()}</div>
    <div class="converter-actions">
      <button class="action-button" type="button" onclick={swap} title={m.converter_swap()}><RotateCcw size={17} /><span>{m.converter_swap()}</span></button>
      <button class="action-button" type="button" onclick={copyOutput} title={m.converter_copy()}><Copy size={17} /><span>{m.converter_copy()}</span></button>
      <button class="action-button" type="button" onclick={clear} title={m.converter_clear()}><Trash2 size={17} /><span>{m.converter_clear()}</span></button>
    </div>
  </div>
  <div class="converter-grid">
    <div class:output-active={active === 'espangul'} class="editor-pane">
      <label class="editor-label" for="spanish-editor">
        <span>{active === 'espangul' ? m.converter_reverse() : m.converter_spanish()}</span>
        {#if active === 'spanish'}<span class="direction-tag">A</span>{/if}
      </label>
      <textarea id="spanish-editor" aria-label={active === 'espangul' ? m.converter_reverse() : m.converter_spanish()} class="editor" bind:value={spanish} placeholder={m.converter_spanish_placeholder()} oninput={updateFromSpanish} spellcheck="true"></textarea>
      <p class="editor-help">{active === 'espangul' ? m.converter_reverse_note() : m.converter_input_help()}</p>
    </div>
    <div class:output-active={active === 'spanish'} class="editor-pane">
      <label class="editor-label" for="espangul-editor">
        <span>{m.converter_espangul()}</span>
        {#if active === 'espangul'}<span class="direction-tag">한</span>{/if}
      </label>
      <textarea id="espangul-editor" aria-label={m.converter_espangul()} class="editor espangul" bind:value={espangul} placeholder={m.converter_espangul_placeholder()} oninput={updateFromEspangul} spellcheck="false"></textarea>
      <p class="editor-help">{active === 'spanish' ? m.converter_reverse_note() : m.converter_input_help()}</p>
    </div>
  </div>
  {#if visibleWarnings.length}
    <div class="warning-list" aria-live="polite">
      {#each visibleWarnings.slice(0, 3) as warning}
        <div class="warning-item"><span aria-hidden="true">△</span><span><strong>{warning.rule}</strong> — {warningMessage(warning)}</span></div>
      {/each}
    </div>
  {/if}
  {#if showExamples}
    <div class="examples" aria-label={m.converter_examples()}>
      {#each examples as example}
        <button class="example-chip" type="button" onclick={() => { spanish = example; updateFromSpanish(); }}>{example}</button>
      {/each}
    </div>
  {/if}
</section>

{#if toast}<div class="toast" role="status"><Check size={16} style="display:inline;vertical-align:-3px;margin-right:7px" />{m.converter_copied()}</div>{/if}
