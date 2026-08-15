<script lang="ts">
  import PageHeader from '$lib/components/PageHeader.svelte';
  import * as m from '$lib/paraglide/messages.js';
  import { compoundKeyboardEntries, keystrokesForEspangul, shiftedKeyboardEntries, simpleKeyboardEntries, type KeyboardEntry } from '$lib/data/keyboard';
  const sections: Array<[string, KeyboardEntry[]]> = [
    [m.keyboard_base(), simpleKeyboardEntries],
    [m.keyboard_shift(), shiftedKeyboardEntries],
    [m.keyboard_compound(), compoundKeyboardEntries]
  ];
  const words = [
    { spanish: 'pelo', espangul: '페로' }, { spanish: 'perro', espangul: '페쪼' },
    { spanish: 'mañana', espangul: '마따나' }, { spanish: 'México', espangul: "'메히코" },
    { spanish: 'quiero', espangul: '켸조' }, { spanish: 'español', espangul: '엣파똘' }
  ];
</script>

<svelte:head><title>{m.page_keyboard_title()} · Espangul</title></svelte:head>
<main id="main-content">
  <PageHeader title={m.page_keyboard_title()} intro={m.page_keyboard_intro()} />
  <div class="shell page-content">
    {#each sections as section}
      <section class="keyboard-section"><h2 class="subheading">{section[0]}</h2><div class="key-grid">{#each section[1] as entry}<div class="key-card"><span class="jamo">{entry.jamo}</span><span class="keycaps">{#each entry.keys as key}<kbd>{key}</kbd>{/each}</span></div>{/each}</div></section>
    {/each}
    <section class="keyboard-section"><h2 class="subheading">{m.keyboard_words()}</h2><div class="word-sequences">{#each words as word}<article class="word-sequence"><div class="word-sequence-head"><strong>{word.spanish}</strong><span class="hangul">{word.espangul}</span></div><span class="field-label">{m.keyboard_sequence()}</span><div class="keycaps" style="justify-content:flex-start">{#each keystrokesForEspangul(word.espangul) as key}<kbd>{key}</kbd>{/each}</div></article>{/each}</div></section>
  </div>
</main>
