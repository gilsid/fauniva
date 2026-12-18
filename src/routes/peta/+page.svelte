<script lang="ts">
	import MapView from '#lib/components/MapView.svelte';
	import type { MapPoint } from '#lib/types.ts';

	let { data } = $props();

	const pulau = $derived(data.initialPulau);
	const selectedSlug = $derived(data.initialSpecies?.slug ?? '');
	const selectedNama = $derived(data.initialSpecies?.nama ?? '');

	let liveSlug = $state<string | null>(null);
	let liveCoords = $state<[number, number][] | null>(null);

	$effect(() => {
		const slug = selectedSlug;
		const promise = data.liveRequestedPoints;
		let cancelled = false;
		liveSlug = null;
		liveCoords = null;
		if (!slug || !promise) return;
		promise
			.then((coords) => {
				if (cancelled || !coords?.length) return;
				liveSlug = slug;
				liveCoords = coords;
			})
			.catch(() => {});
		return () => {
			cancelled = true;
		};
	});

	const basePoints = $derived.by<MapPoint[]>(() => {
		if (!data.pointsBlob) return [];
		const out: MapPoint[] = [];
		for (const entry of data.pointsBlob.split(';')) {
			const parts = entry.split(',');
			const s = data.species[Number(parts[2])];
			if (!s) continue;
			out.push({
				lat: Number(parts[0]),
				lng: Number(parts[1]),
				slug: s.slug,
				nama: s.nama,
				tipe: s.tipe,
				pulau: s.pulau
			});
		}
		return out;
	});

	const points = $derived.by<MapPoint[]>(() => {
		if (!liveSlug || liveSlug !== selectedSlug || !liveCoords?.length) return basePoints;
		const target = data.species.find((s) => s.slug === liveSlug);
		if (!target) return basePoints;
		const filtered = basePoints.filter((p) => p.slug !== liveSlug);
		const seen = new Set<string>();
		for (const [lat, lng] of liveCoords) {
			const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
			if (seen.has(key)) continue;
			seen.add(key);
			filtered.push({
				lat: Number(lat.toFixed(3)),
				lng: Number(lng.toFixed(3)),
				slug: target.slug,
				nama: target.nama,
				tipe: target.tipe,
				pulau: target.pulau
			});
		}
		return filtered;
	});

	const visible = $derived(
		points.filter(
			(p) => (!selectedSlug || p.slug === selectedSlug) && (!pulau || p.pulau.includes(pulau))
		)
	);

	// Daftar satwa unik pada tampilan peta saat ini (jalur setara untuk pengguna papan ketik & pembaca layar).
	const visibleSpecies = $derived.by(() => {
		const bySlugMap = new Map<string, { slug: string; nama: string; tipe: string; count: number }>();
		for (const p of visible) {
			const existing = bySlugMap.get(p.slug);
			if (existing) existing.count++;
			else bySlugMap.set(p.slug, { slug: p.slug, nama: p.nama, tipe: p.tipe, count: 1 });
		}
		return [...bySlugMap.values()].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
	});

	const pulauHref = (p: string) => (p ? `/peta?pulau=${encodeURIComponent(p)}` : '/peta');
	const filterSpeciesHref = (slug: string) =>
		pulau ? `/peta?pulau=${encodeURIComponent(pulau)}&s=${encodeURIComponent(slug)}` : `/peta?s=${encodeURIComponent(slug)}`;
	const clearSpeciesHref = $derived(pulau ? pulauHref(pulau) : '/peta');
</script>

<svelte:head>
	<title>{selectedNama ? `Peta ${selectedNama} · Fauniva` : pulau ? `Peta ${pulau} · Fauniva` : 'Peta persebaran · Fauniva'}</title>
</svelte:head>

<header class="page-head">
	<p class="kicker">GBIF · titik pengamatan</p>
	<h1>Peta persebaran</h1>
	<p class="intro">Titik pengamatan satwa Indonesia dari GBIF. Ketuk titik pada peta atau pilih dari indeks satwa di bawah untuk menyaring dan membuka detail satwa.</p>
</header>

{#if selectedSlug}
	<div class="active-species">
		<a class="chip on" href={clearSpeciesHref} aria-label="Hapus filter satwa {selectedNama}" data-sveltekit-reset="false">
			<span>Satwa: {selectedNama}</span>
			<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
				<path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
			</svg>
		</a>
		<a class="detail-back" href="/?s={encodeURIComponent(selectedSlug)}">Buka detail satwa →</a>
	</div>
{/if}

<div class="strip wrap-wide filter-strip" role="group" aria-label="Filter pulau">
	<a class="chip" aria-current={!pulau && !selectedSlug ? 'true' : undefined} href="/peta" data-sveltekit-reset="false">Semua pulau</a>
	{#each data.pulauOptions as p}
		<a class="chip" aria-current={pulau === p ? 'true' : undefined} href={pulauHref(p)} data-sveltekit-reset="false">{p}</a>
	{/each}
</div>

<p class="meta" role="status" aria-live="polite" aria-atomic="true">
	<b>{visible.length.toLocaleString('id-ID')} titik pengamatan</b> · {visibleSpecies.length} satwa
</p>

<MapView {points} {pulau} slug={selectedSlug} />

<p class="credit">Peta dasar: OpenFreeMap dan OpenStreetMap contributors. Titik pengamatan: GBIF.</p>

{#if visibleSpecies.length}
	<details class="map-index">
		<summary>
			<span>Indeks satwa pada peta ini</span>
			<span class="kicker">{visibleSpecies.length} satwa</span>
		</summary>
		<ul>
			{#each visibleSpecies as item (item.slug)}
				<li>
					<div class="idx-name">
						<b>{item.nama}</b>
						<span class="kicker">{item.tipe} · {item.count} titik pengamatan</span>
					</div>
					<div class="idx-actions">
						{#if selectedSlug !== item.slug}
							<a class="idx-filter" href={filterSpeciesHref(item.slug)} data-sveltekit-reset="false">Filter di peta</a>
						{/if}
						<a class="idx-detail" href="/?s={encodeURIComponent(item.slug)}">Buka detail satwa →</a>
					</div>
				</li>
			{/each}
		</ul>
	</details>
{/if}

<style>
	.page-head { margin-bottom: var(--s-4); }
	.page-head .kicker { margin: 0 0 var(--s-1); }
	h1 {
		margin: 0 0 var(--s-2);
		font: 600 var(--t-xl)/1.06 var(--font-display);
		letter-spacing: -0.015em;
	}
	.intro { margin: 0; color: var(--ink-2); max-width: 62ch; }
	.active-species {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-3);
		margin-bottom: var(--s-2);
	}
	.detail-back {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		color: var(--accent);
		font-weight: 700;
		font-size: var(--t-s);
	}
	.filter-strip { margin-bottom: var(--s-2); }
	.meta {
		margin: 0 0 var(--s-3);
		font: 500 var(--t-s)/1.3 var(--font-mono);
		font-variant-numeric: tabular-nums;
		color: var(--ink-2);
	}
	.meta b { color: var(--ink); font-weight: 700; }
	.credit { margin: var(--s-3) 0 0; font-size: var(--t-caption); color: var(--ink-2); }

	.map-index {
		margin-top: var(--s-5);
		background: var(--card);
		border: var(--bw) solid var(--rule);
		border-radius: var(--r-m);
	}
	.map-index summary {
		min-height: var(--tap);
		padding: var(--s-3) var(--s-4);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		font-weight: 700;
		cursor: pointer;
		list-style: none;
	}
	.map-index summary::-webkit-details-marker { display: none; }
	.map-index summary::before {
		content: '+';
		font-family: var(--font-mono);
		font-weight: 700;
		margin-right: var(--s-2);
		color: var(--accent);
	}
	.map-index[open] summary::before { content: '−'; }
	.map-index summary > span:first-child { flex: 1; }
	.map-index ul {
		list-style: none;
		margin: 0;
		padding: 0 var(--s-4) var(--s-3);
		border-top: var(--bw) solid var(--rule);
	}
	.map-index li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2) var(--s-4);
		padding: var(--s-2) 0;
		border-bottom: var(--bw) solid var(--rule);
	}
	.map-index li:last-child { border-bottom: 0; }
	.idx-name { display: grid; gap: 2px; }
	.idx-actions { display: flex; flex-wrap: wrap; gap: var(--s-3); }
	.idx-filter, .idx-detail {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		font-size: var(--t-s);
		font-weight: 700;
	}
	.idx-filter { color: var(--ink-2); }
	.idx-detail { color: var(--accent); }
</style>
