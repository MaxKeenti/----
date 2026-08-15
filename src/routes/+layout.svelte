<script lang="ts">
  import '../app.css';
  import * as m from '$lib/paraglide/messages.js';
  import SiteHeader from '$lib/components/SiteHeader.svelte';
  let { children } = $props();
</script>

<svelte:head>
  <title>{m.site_title()}</title>
  <meta name="description" content="Espangul: una ortografía fonémica experimental para escribir español con Hangul moderno." />
</svelte:head>

<SiteHeader />
{@render children()}
<footer class="site-footer">
  <div class="shell footer-row"><span>{m.footer_note()}</span><span aria-hidden="true">Español ↔ 한글</span></div>
</footer>
