<script lang="ts">
	import MapView from '#lib/components/MapView.svelte';

	let { data } = $props();
	let pulau = $state('');
	const visible = $derived(pulau ? data.points.filter((p) => p.pulau.includes(pulau)) : data.points);
	const speciesCount = $derived(new Set(visible.map((p) => p.slug)).size);
</script>

<svelte:head><title>Peta persebaran · Fauniva</title></svelte:head>

<h1>Peta persebaran</h1>
<p class="intro">Titik pengamatan dari GBIF. Klik titik untuk melihat satwanya. Data fallback dipakai saat GBIF tidak merespons.</p>

<div class="chips" role="group" aria-label="Filter pulau">
	<button class="chip" class:on={!pulau} onclick={() => (pulau = '')}>Semua pulau</button>
	{#each data.pulauOptions as p}<button class="chip" class:on={pulau === p} onclick={() => (pulau = p)}>{p}</button>{/each}
</div>

<div class="meta"><b>{visible.length} titik</b><span>{speciesCount} satwa</span></div>
<MapView points={data.points} {pulau} />
<p class="credit">Peta: OpenFreeMap dan OpenStreetMap contributors. Titik: GBIF. Jika WebGL tidak tersedia, peta SVG sederhana ditampilkan.</p>

<style>
	h1 { margin: 0 0 8px; font-family: var(--font-display); font-size: clamp(36px, 5vw, 56px); }
	.intro { margin: 0 0 18px; color: var(--ink-2); max-width: 720px; }
	.chips { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }
	.chip { min-height: 40px; padding: 0 16px; border-radius: 999px; border: 2px solid var(--ink); background: transparent; color: var(--ink); cursor: pointer; }
	.chip.on { background: var(--ink); color: var(--panel-ink); }
	.meta { display: flex; gap: 16px; margin-bottom: 10px; color: var(--ink-2); }
	.meta b { color: var(--ink); }
	.credit { font-size: 13px; color: var(--ink-2); }
</style>
