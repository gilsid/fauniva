<script lang="ts">
	import MapView from '#lib/components/MapView.svelte';

	let { data } = $props();
	let pulau = $state('');
	let selectedSlug = $state('');
	let selectedNama = $state('');

	$effect(() => {
		pulau = data.initialPulau;
		selectedSlug = data.initialSpecies?.slug ?? '';
		selectedNama = data.initialSpecies?.nama ?? '';
	});

	const visible = $derived(
		data.points.filter(
			(p) => (!selectedSlug || p.slug === selectedSlug) && (!pulau || p.pulau.includes(pulau))
		)
	);
	const speciesCount = $derived(new Set(visible.map((p) => p.slug)).size);

	function selectPulau(p: string) {
		pulau = p;
		selectedSlug = '';
		selectedNama = '';
	}
</script>

<svelte:head><title>Peta persebaran · Fauniva</title></svelte:head>

<h1>Peta persebaran</h1>
<p class="intro">Titik pengamatan satwa Indonesia dari GBIF. Klik titik pada peta untuk melihat detail satwanya.</p>

<div class="chips" role="group" aria-label="Filter pulau">
	<button class="chip" class:on={!pulau && !selectedSlug} onclick={() => selectPulau('')}>Semua pulau</button>
	{#each data.pulauOptions as p}<button class="chip" class:on={pulau === p && !selectedSlug} onclick={() => selectPulau(p)}>{p}</button>{/each}
	{#if selectedSlug}
		<button class="chip species-chip" onclick={() => selectPulau('')}>
			Satwa: {selectedNama} ✕
		</button>
	{/if}
</div>

<div class="meta"><b>{visible.length.toLocaleString('id-ID')} titik</b><span>{speciesCount} satwa</span></div>
<MapView points={data.points} {pulau} slug={selectedSlug} />
<p class="credit">Peta: OpenFreeMap dan OpenStreetMap contributors. Titik: GBIF. Jika WebGL tidak tersedia, peta SVG ditampilkan.</p>

<style>
	h1 { margin: 0 0 8px; font-family: var(--font-display); font-size: clamp(36px, 5vw, 56px); }
	.intro { margin: 0 0 18px; color: var(--ink-2); max-width: 720px; }
	.chips { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }
	.chip { min-height: 40px; padding: 0 16px; border-radius: 999px; border: 2px solid var(--ink); background: transparent; color: var(--ink); cursor: pointer; }
	.chip.on { background: var(--ink); color: var(--panel-ink); }
	.chip.species-chip { border-color: var(--teal); background: var(--teal); color: #fff; }
	.meta { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-bottom: 10px; color: var(--ink-2); }
	.meta b { color: var(--ink); }
	.credit { font-size: 13px; color: var(--ink-2); }
</style>
