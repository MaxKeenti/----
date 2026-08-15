<script lang="ts">
  let { title, intro, kicker = 'ESPANGUL · v0.1' }: { title: string; intro: string; kicker?: string } = $props();
</script>

<header class="page-header">
  <div class="shell page-header-inner">
    <div><p class="kicker">{kicker}</p><h1>{title}</h1></div>
    <p>{intro}</p>
  </div>
</header>
