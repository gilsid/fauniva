<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import type { Species } from '#lib/data/species.ts';
	import type { Detail, Photo, Recording } from '#lib/types.ts';
	import { licLabel } from '#lib/format.ts';
	import Player from './Player.svelte';
	import DistMap from './DistMap.svelte';

	let {
		species,
		initialDetail = null,
		detail = null,
		hasAudio = true,
		eager = true
	}: {
		species: Species;
		initialDetail?: Detail | null;
		detail?: Promise<Detail> | null;
		hasAudio?: boolean;
		eager?: boolean;
	} = $props();

	let live = $state<Detail | null>(null);
	let liveSlug = $state<string | null>(null);
	let failed = $state(false);

	// Gabungkan rekaman live tanpa memutus rekaman pertama yang sedang diputar.
	function mergeRecordings(base: Recording[], incoming: Recording[]): Recording[] {
		if (!base.length) return incoming;
		if (!incoming.length) return base;
		const seen = new Set(base.map((r) => r.id));
		const merged = [...base];
		for (const r of incoming) {
			if (!seen.has(r.id)) {
				seen.add(r.id);
				merged.push(r);
			}
			if (merged.length >= 5) break;
		}
		return merged;
	}

	$effect(() => {
		const slug = species.slug;
		const promise = detail;
		let cancelled = false;
		live = null;
		liveSlug = null;
		failed = false;

		if (!promise) return;
		promise
			.then((res) => {
				if (cancelled) return;
				live = res;
				liveSlug = slug;
			})
			.catch(() => {
				if (!cancelled && !initialDetail) failed = true;
			});

		return () => {
			cancelled = true;
		};
	});

	const d = $derived.by<Detail | null>(() => {
		const fresh = liveSlug === species.slug ? live : null;
		if (!initialDetail) return fresh;
		if (!fresh) return initialDetail;
		return {
			taxon: fresh.taxon ?? initialDetail.taxon,
			wiki: fresh.wiki ?? initialDetail.wiki,
			recs: mergeRecordings(initialDetail.recs, fresh.recs),
			vids: fresh.vids.length ? fresh.vids : initialDetail.vids,
			map: fresh.map.points.length ? fresh.map : initialDetail.map
		};
	});

	function photoCredit(photo: Photo): string {
		const parts: string[] = [];
		const attr = photo.attribution?.trim();
		if (attr) parts.push(attr);
		const lic = licLabel(photo.license);
		if (lic && (!attr || !attr.toLowerCase().includes(lic.toLowerCase()))) parts.push(lic);
		if (!attr || !attr.toLowerCase().includes('inaturalist')) parts.push('iNaturalist');
		return parts.join(' · ');
	}
</script>

{#key species.slug}
	<article class="plate" aria-labelledby="plate-title">
		<header class="plate-head">
			<p class="kicker">{species.tipe} · {species.pulau.join(' · ')}</p>
			<h1 id="plate-title" tabindex="-1">{species.nama}</h1>
			<p class="sci" lang="la">{species.latin}</p>
		</header>

		{#if d}
			<Player recs={d.recs} />

			<div class="body">
				{#if d.taxon?.photo}
					<figure class="photo">
						<img
							src={d.taxon.photo.url}
							alt={species.nama}
							loading={eager ? 'eager' : 'lazy'}
							fetchpriority={eager ? 'high' : undefined}
							decoding="async"
						/>
						<figcaption>Foto: {photoCredit(d.taxon.photo)}</figcaption>
					</figure>
				{:else}
					<div class="nophoto">Foto belum tersedia</div>
				{/if}

				<div class="bio">
					{#if d.wiki}
						<p class="desc">{d.wiki.text}</p>
						<a class="more" href={d.wiki.url} target="_blank" rel="noopener noreferrer">Baca di Wikipedia ({d.wiki.lang.toUpperCase()}) ↗</a>
					{:else}
						<p class="dim">Ringkasan Wikipedia belum tersedia untuk satwa ini.</p>
					{/if}
				</div>
			</div>

			<section class="atlas" aria-labelledby="atlas-h">
				<div class="atlas-head">
					<h2 id="atlas-h">Persebaran di Indonesia</h2>
					<a class="map-link" href="/peta?s={encodeURIComponent(species.slug)}">Buka peta interaktif →</a>
				</div>
				<DistMap map={d.map} pulau={species.pulau} />
			</section>

			{#if d.vids.length}
				<section class="vids" aria-labelledby="vid-h">
					<h2 id="vid-h">Video</h2>
					<div class="vid-grid">
						{#each d.vids as v (v.src)}
							<figure>
								<!-- svelte-ignore a11y_media_has_caption -->
								<video controls preload="none" poster={v.poster ?? undefined} playsinline><source src={v.src} type={v.mime} /></video>
								<figcaption><a href={v.pageUrl} target="_blank" rel="noopener noreferrer">{v.title}</a>{#if v.author} · {v.author}{/if}{#if v.license} · {v.license}{/if} · Wikimedia Commons</figcaption>
							</figure>
						{/each}
					</div>
				</section>
			{/if}
		{:else if failed}
			<div class="err-box" role="alert">
				<p class="dim">Detail satwa gagal dimuat karena gangguan jaringan sementara.</p>
				<button type="button" class="btn btn-ghost" onclick={() => refreshAll()}>Muat ulang data</button>
			</div>
		{:else}
			<div class="skel" role="status" aria-label="Memuat detail satwa">
				{#if hasAudio}
					<div class="skel-deck"></div>
				{:else}
					<div class="skel-bar skel-none"></div>
				{/if}
				<div class="body">
					<div class="skel-bar skel-photo"></div>
					<div class="skel-bio">
						<div class="skel-bar skel-line"></div>
						<div class="skel-bar skel-line"></div>
						<div class="skel-bar skel-line"></div>
						<div class="skel-bar skel-line short"></div>
					</div>
				</div>
				<div class="skel-atlas-wrap">
					<div class="skel-bar skel-atlas-head"></div>
					<div class="skel-bar skel-atlas"></div>
					<div class="skel-bar skel-caption"></div>
				</div>
			</div>
		{/if}
	</article>
{/key}

<style>
	.plate {
		container-type: inline-size;
		container-name: plate;
		background: var(--card);
		border: var(--bw) solid var(--rule);
		border-radius: var(--r-l);
		padding: clamp(16px, 3vw, 40px);
		display: grid;
		gap: var(--s-6);
		min-width: 0;
	}
	.plate-head {
		border-bottom: var(--bw-strong) solid var(--ink);
		padding-bottom: var(--s-4);
	}
	.plate-head .kicker { margin: 0; }
	h1 {
		margin: var(--s-2) 0 var(--s-1);
		font: 600 var(--t-2xl)/1.08 var(--font-display);
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	h1:focus:not(:focus-visible) { outline: none; }
	h1:focus-visible { outline-offset: 4px; }
	.plate-head .sci { margin: 0; font-size: var(--t-m); color: var(--ink-2); }

	.body { display: grid; gap: var(--s-5); }
	/* Container query: 2 kolom hanya aktif bila lebar dalam plate benar-benar memadai */
	@container plate (min-width: 580px) {
		.body { grid-template-columns: 5fr 7fr; align-items: start; }
	}
	figure { margin: 0; }
	.photo img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--r-m);
		background: var(--paper-2);
		display: block;
	}
	figcaption { margin-top: var(--s-2); font-size: var(--t-caption); color: var(--ink-2); }
	figcaption a, .more, .map-link { color: var(--accent); }
	.bio { display: grid; gap: var(--s-2); align-content: start; }
	.desc { margin: 0; font-size: var(--t-m); line-height: 1.65; max-width: 62ch; }
	.dim { margin: 0; color: var(--ink-2); }
	.more, .map-link {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		font-weight: 700;
		justify-self: start;
	}
	.nophoto {
		aspect-ratio: 4 / 3;
		display: grid;
		place-items: center;
		border: var(--bw) dashed var(--rule-strong);
		border-radius: var(--r-m);
		color: var(--ink-2);
		background: var(--paper);
	}

	h2 { margin: 0; font: 600 var(--t-l)/1.2 var(--font-display); }
	.atlas, .vids {
		display: grid;
		gap: var(--s-3);
		padding-top: var(--s-5);
		border-top: var(--bw) solid var(--rule);
	}
	.atlas-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--s-2) var(--s-4);
	}
	.vid-grid {
		display: grid;
		gap: var(--s-4);
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
	}
	video {
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: var(--r-m);
		background: var(--ink);
		display: block;
	}
	.err-box { display: grid; gap: var(--s-3); justify-items: start; }

	/* Skeleton hanya tampil bila tidak ada data kurasi; ukurannya selaras konten aktual */
	.skel { display: grid; gap: var(--s-6); }
	.skel-deck {
		height: calc(clamp(132px, 34vw, 240px) + 176px);
		border-radius: var(--r-m);
		background: linear-gradient(100deg, var(--deck) 30%, var(--deck-2) 50%, var(--deck) 70%);
		background-size: 200% 100%;
		animation: plate-shimmer 1.5s ease-in-out infinite;
	}
	.skel-none { height: 54px; }
	.skel-bar {
		border-radius: var(--r-m);
		background: linear-gradient(100deg, var(--paper-2) 30%, var(--card) 50%, var(--paper-2) 70%);
		background-size: 200% 100%;
		animation: plate-shimmer 1.5s ease-in-out infinite;
	}
	.skel-photo { aspect-ratio: 4 / 3; }
	.skel-bio { display: grid; gap: var(--s-3); align-content: start; }
	.skel-line { height: 18px; border-radius: var(--r-s); }
	.skel-line.short { width: 62%; }
	.skel-atlas-wrap { display: grid; gap: var(--s-3); padding-top: var(--s-5); border-top: var(--bw) solid var(--rule); }
	.skel-atlas-head { height: 26px; width: 42%; border-radius: var(--r-s); }
	.skel-atlas { aspect-ratio: 720 / 311; }
	.skel-caption { height: 18px; width: 55%; border-radius: var(--r-s); }
	@keyframes plate-shimmer {
		0% { background-position: 100% 0; }
		100% { background-position: -100% 0; }
	}

	@media (max-width: 979px) {
		.plate {
			margin-inline: calc(-1 * var(--gutter));
			border-radius: 0;
			border-inline: 0;
			border-top: var(--bw) solid var(--rule);
			border-bottom: var(--bw) solid var(--rule);
			padding-inline: var(--gutter);
		}
	}
</style>
