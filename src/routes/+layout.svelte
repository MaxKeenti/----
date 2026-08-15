<script lang="ts">
  import '../app.css';
  import * as m from '$lib/paraglide/messages.js';
  import SiteHeader from '$lib/components/SiteHeader.svelte';
  let { children } = $props();
</script>

<svelte:head>
  <title>{m.site_title()}</title>
  <meta name="description" content={m.site_description()} />
  <meta property="og:title" content={m.site_title()} />
  <meta property="og:description" content={m.site_description()} />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<SiteHeader />
{@render children()}
<footer class="site-footer">
  <div class="shell footer-row"><span>{m.footer_note()}</span><span aria-hidden="true">Español ↔ 한글</span></div>
</footer>
