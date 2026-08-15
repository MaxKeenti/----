<script lang="ts">
  import { page } from '$app/state';
  import { Menu, X } from '@lucide/svelte';
  import * as m from '$lib/paraglide/messages.js';
  import { getLocale, setLocale } from '$lib/paraglide/runtime.js';
  import { appState } from '$lib/state/app.svelte';

  let open = $state(false);
  const links = $derived([
    { href: '/', label: m.nav_converter() },
    { href: '/playground', label: m.nav_playground() },
    { href: '/learn', label: m.nav_learn() },
    { href: '/keyboard', label: m.nav_keyboard() },
    { href: '/rules', label: m.nav_rules() },
    { href: '/lab', label: m.nav_lab() }
  ]);

  function current(href: string) {
    return href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
  }
</script>

<a class="skip-link" href="#main-content">{m.skip_content()}</a>
<header class="site-header">
  <div class="shell header-row">
    <a class="wordmark" href="/" aria-label="Espangul">ESPANGUL</a>
    <nav class="desktop-nav" aria-label={m.nav_main()}>
      {#each links as link}
        <a class="nav-link" href={link.href} aria-current={current(link.href) ? 'page' : undefined}>{link.label}</a>
      {/each}
    </nav>
    <div class="header-tools">
      <label>
        <span class="sr-only">{m.theme_label()}</span>
        <select class="compact-select" value={appState.theme} onchange={(event) => appState.setTheme((event.currentTarget as HTMLSelectElement).value as 'light' | 'dark' | 'system')}>
          <option value="system">{m.theme_system()}</option>
          <option value="light">{m.theme_light()}</option>
          <option value="dark">{m.theme_dark()}</option>
        </select>
      </label>
      <label>
        <span class="sr-only">{m.language_label()}</span>
        <select class="compact-select" value={getLocale()} onchange={(event) => setLocale((event.currentTarget as HTMLSelectElement).value as 'es' | 'en')}>
          <option value="es">ES</option>
          <option value="en">EN</option>
        </select>
      </label>
      <button class="icon-button menu-button" type="button" aria-expanded={open} aria-label={open ? m.menu_close() : m.menu_open()} onclick={() => open = !open}>
        {#if open}<X size={20} />{:else}<Menu size={20} />{/if}
      </button>
    </div>
  </div>
  {#if open}
    <nav class="mobile-nav" aria-label={m.nav_main()}>
      {#each links as link}
        <a class="nav-link" href={link.href} aria-current={current(link.href) ? 'page' : undefined} onclick={() => open = false}>{link.label}<span aria-hidden="true">↗</span></a>
      {/each}
      <div class="mobile-tools">
        <select aria-label={m.theme_label()} class="compact-select" value={appState.theme} onchange={(event) => appState.setTheme((event.currentTarget as HTMLSelectElement).value as 'light' | 'dark' | 'system')}>
          <option value="system">{m.theme_system()}</option><option value="light">{m.theme_light()}</option><option value="dark">{m.theme_dark()}</option>
        </select>
        <select aria-label={m.language_label()} class="compact-select" value={getLocale()} onchange={(event) => setLocale((event.currentTarget as HTMLSelectElement).value as 'es' | 'en')}>
          <option value="es">Español</option><option value="en">English</option>
        </select>
      </div>
    </nav>
  {/if}
</header>
