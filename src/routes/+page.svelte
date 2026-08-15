<script lang="ts">
  import { ArrowUpRight } from '@lucide/svelte';
  import * as m from '$lib/paraglide/messages.js';
  import Converter from '$lib/components/Converter.svelte';
</script>

<main id="main-content">
  <section class="hero shell">
    <p class="kicker">{m.hero_kicker()}</p>
    <h1>{m.hero_title()}</h1>
    <p class="hero-subtitle">{m.hero_subtitle()}</p>
    <p class="hero-note">{m.hero_note()}</p>
  </section>
  <div class="shell"><Converter /></div>
  <section class="editorial-section">
    <div class="shell">
      <div class="section-intro">
        <h2 class="section-title">{m.home_how_title()}</h2>
        <p class="section-lede">{m.home_how_text()}</p>
      </div>
      <div class="steps">
        <article class="step"><span class="step-number">01</span><h3>{m.home_step_one()}</h3><p>{m.home_step_one_text()}</p></article>
        <article class="step"><span class="step-number">02</span><h3>{m.home_step_two()}</h3><p>{m.home_step_two_text()}</p></article>
        <article class="step"><span class="step-number">03</span><h3>{m.home_step_three()}</h3><p>{m.home_step_three_text()}</p></article>
      </div>
      <a class="text-link" href="/playground">{m.home_explore()} <ArrowUpRight size={18} /></a>
    </div>
  </section>
</main>
