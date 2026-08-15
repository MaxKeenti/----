<script lang="ts">
  import { AlertTriangle, CheckCircle2, RotateCcw } from '@lucide/svelte';
  import Converter from '$lib/components/Converter.svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import { consonantLabels } from '$lib/data/mappings';
  import { LEADING_JAMO } from '$lib/espangul/hangul';
  import type { ConsonantPhoneme } from '$lib/espangul';
  import { validateOrthographyConfig } from '$lib/espangul';
  import * as m from '$lib/paraglide/messages.js';
  import { appState } from '$lib/state/app.svelte';

  const editable: ConsonantPhoneme[] = ['f', 'ny', 'r', 'rr', 'y', 'x', 'theta'];
  let validation = $derived(validateOrthographyConfig(appState.config));
</script>

<svelte:head><title>{m.page_lab_title()} · Espangul</title></svelte:head>
<main id="main-content">
  <PageHeader title={m.page_lab_title()} intro={m.page_lab_intro()} />
  <div class="shell page-content lab-layout">
    <section class="lab-controls">
      <div class="lab-section"><h2>{m.lab_preset()}</h2><div class="preset-row"><button class="secondary-button" type="button" onclick={() => appState.usePreset('default')}>{m.lab_default()}</button><button class="secondary-button" type="button" onclick={() => appState.usePreset('distincion')}>{m.lab_distincion()}</button></div></div>
      <div class="lab-section"><h2>{m.lab_mapping()}</h2><div class="mapping-editor">{#each editable as phoneme}<div class="mapping-row"><label for={`mapping-${phoneme}`}>{consonantLabels[phoneme]} {#if phoneme === 'theta' && !appState.config.thetaActive}<span class="badge">{m.status_inactive()}</span>{/if}</label><select id={`mapping-${phoneme}`} class="jamo-select" value={appState.config.consonants[phoneme]} onchange={(event) => appState.setMapping(phoneme, (event.currentTarget as HTMLSelectElement).value)}>{#each LEADING_JAMO as jamo}<option value={jamo}>{jamo}</option>{/each}</select></div>{/each}</div></div>
      <div class="lab-section"><h2>{m.lab_validation()}</h2><div class:invalid={!validation.valid} class="validation-summary">{#if validation.valid}<CheckCircle2 size={18} />{m.lab_valid()}{:else}<AlertTriangle size={18} />{m.lab_invalid()}{/if}</div>{#if !appState.config.thetaActive}<p class="muted">{m.lab_inactive_theta()}</p>{/if}{#if validation.collisions.length}<p class="muted">{m.lab_collision()}</p><ul class="collision-list">{#each validation.collisions as collision}<li>{collision.jamo}: {collision.phonemes.map((item) => `/${item}/`).join(' · ')}</li>{/each}</ul>{/if}<p class="muted">{m.lab_saved()}</p><button class="secondary-button" type="button" onclick={() => appState.resetConfig()}><RotateCcw size={15} style="display:inline;vertical-align:-3px" /> {m.lab_reset()}</button></div>
    </section>
    <section class="lab-preview"><span class="field-label">{m.lab_preview()}</span><Converter initial="faro, año, pero, perro, yo, gente, zapato" showExamples={false} /></section>
  </div>
</main>
