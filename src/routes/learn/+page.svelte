<script lang="ts">
  import { Check, ChevronLeft, ChevronRight } from '@lucide/svelte';
  import PageHeader from '$lib/components/PageHeader.svelte';
  import { lessons, type LocalizedText } from '$lib/data/content';
  import * as m from '$lib/paraglide/messages.js';
  import { getLocale } from '$lib/paraglide/runtime.js';
  import { appState } from '$lib/state/app.svelte';

  let current = $state(0);
  let revealed = $state(false);
  let answer = $state('');
  let checked = $state(false);
  const locale = getLocale() as 'es' | 'en';
  const t = (value: LocalizedText) => value[locale];
  let lesson = $derived(lessons[current]);
  let correct = $derived(answer.normalize('NFC').trim() === lesson.challenge.answer);

  function go(index: number) {
    current = Math.max(0, Math.min(lessons.length - 1, index));
    revealed = false; answer = ''; checked = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
</script>

<svelte:head><title>{m.page_learn_title()} · Espangul</title></svelte:head>
<main id="main-content">
  <PageHeader title={m.page_learn_title()} intro={m.page_learn_intro()} />
  <div class="shell page-content lesson-layout">
    <aside class="lesson-index">
      <span class="field-label">{m.lesson_progress()} · {appState.learned.length}/8</span>
      <div class="progress-track"><div class="progress-fill" style:width={`${appState.learned.length / lessons.length * 100}%`}></div></div>
      <nav class="lesson-nav" aria-label={m.page_learn_title()}>
        {#each lessons as item, index}
          <button type="button" class:active={index === current} onclick={() => go(index)}><span>{item.number}</span><span>{t(item.title)}</span>{#if appState.learned.includes(item.id)}<Check class="done" size={15} />{/if}</button>
        {/each}
      </nav>
    </aside>
    <article class="lesson-card">
      <span class="lesson-count">{lesson.number} / 8</span>
      <h2>{t(lesson.title)}</h2>
      <p class="lesson-explanation">{t(lesson.explanation)}</p>
      <div class="example-reveal">
        <button class="reveal-button" type="button" onclick={() => revealed = !revealed}>{revealed ? m.lesson_hide() : m.lesson_reveal()} <span aria-hidden="true">↓</span></button>
        {#if revealed}
          {#each lesson.examples as example}
            <div class="lesson-example"><div><span class="field-label">{m.converter_spanish()}</span><strong>{example.spanish}</strong></div><div><span class="field-label">{m.converter_espangul()}</span><strong class="hangul">{example.espangul}</strong><p>{t(example.note)}</p></div></div>
          {/each}
        {/if}
      </div>
      <section class="challenge">
        <h3>{m.lesson_try()}</h3><p>{t(lesson.challenge.prompt)}</p>
        <div class="answer-row"><input class="text-input small hangul" aria-label={t(lesson.challenge.prompt)} bind:value={answer} oninput={() => checked = false} /><button class="primary-button" type="button" onclick={() => checked = true}>{m.lesson_reveal()}</button></div>
        {#if checked}{#if correct}<p class="result-good">✓ {m.lesson_done()}</p>{:else}<p class="result-try">→ {lesson.challenge.answer}</p>{/if}{/if}
      </section>
      <div class="lesson-actions">
        <button class="secondary-button" type="button" disabled={current === 0} onclick={() => go(current - 1)}><ChevronLeft size={16} style="display:inline;vertical-align:-3px" /> {m.action_previous()}</button>
        <button class="primary-button" type="button" onclick={() => appState.toggleLearned(lesson.id)}>{appState.learned.includes(lesson.id) ? m.lesson_done() : m.lesson_mark()}</button>
        {#if current < lessons.length - 1}<button class="secondary-button" type="button" onclick={() => go(current + 1)}>{m.action_next()} <ChevronRight size={16} style="display:inline;vertical-align:-3px" /></button>{/if}
      </div>
      {#if appState.learned.length}<button class="reveal-button" type="button" onclick={() => appState.resetLearning()}>{m.lesson_reset()}</button>{/if}
    </article>
  </div>
</main>
