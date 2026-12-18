<script lang="ts">
	import type { Species } from '#lib/data/species.ts';
	import type { Detail } from '#lib/types.ts';
	import { licLabel } from '#lib/format.ts';
	import Player from './Player.svelte';
	import DistMap from './DistMap.svelte';
	let { species, detail }: { species: Species; detail: Promise<Detail> | null } = $props();
</script>

{#key species.slug}
	<section class="panel">
		<header>
			<div><h2>{species.nama}</h2><i>{species.latin}</i></div>
			<div class="chips"><span>{species.tipe}</span>{#each species.pulau as p}<span>{p}</span>{/each}</div>
		</header>
		{#await detail}
			<div class="skel" role="status" aria-label="Memuat detail satwa">
				<div class="skel-bar skel-spec"></div>
				<div class="grid">
					<div class="col"><div class="skel-bar skel-photo"></div></div>
					<div class="col">
						<div class="skel-bar skel-line"></div>
						<div class="skel-bar skel-line"></div>
						<div class="skel-bar skel-line short"></div>
					</div>
				</div>
				<div class="skel-bar skel-map"></div>
			</div>
		{:then d}
			{#if d}
				<Player recs={d.recs} />
				<div class="grid">
					<div class="col media">
						{#if d.taxon?.photo}
							<figure>
								<img src={d.taxon.photo.url} alt={species.nama} loading="eager" decoding="async" />
								<figcaption>Foto: {d.taxon.photo.attribution ?? 'iNaturalist'}{#if licLabel(d.taxon.photo.license)} · {licLabel(d.taxon.photo.license)}{/if} · iNaturalist</figcaption>
							</figure>
						{:else}<div class="nophoto">Foto belum tersedia</div>{/if}
					</div>
					<div class="col bio">
						{#if d.wiki}
							<p class="desc">{d.wiki.text}</p>
							<a class="more" href={d.wiki.url} target="_blank" rel="noopener noreferrer">Baca di Wikipedia ({d.wiki.lang.toUpperCase()}) ↗</a>
						{:else}
							<p class="dim">Ringkasan Wikipedia belum tersedia untuk satwa ini.</p>
						{/if}
					</div>
				</div>

				<div class="dist-card">
					<div class="dist-head">
						<div class="dist-title">
							<h3>Persebaran di Indonesia</h3>
							<span class="regions">{species.pulau.join(' · ')}</span>
						</div>
						<a class="map-link" href="/peta?s={encodeURIComponent(species.slug)}">Buka peta interaktif →</a>
					</div>
					<DistMap map={d.map} pulau={species.pulau} />
				</div>

				{#if d.vids.length}
					<div class="vids">
						<div class="lbl">Video</div>
						{#each d.vids as v (v.src)}
							<figure>
								<!-- svelte-ignore a11y_media_has_caption -->
								<video controls preload="none" poster={v.poster ?? undefined} playsinline><source src={v.src} type={v.mime} /></video>
								<figcaption><a href={v.pageUrl} target="_blank" rel="noopener noreferrer">{v.title}</a>{#if v.author} · {v.author}{/if}{#if v.license} · {v.license}{/if} · Wikimedia Commons</figcaption>
							</figure>
						{/each}
					</div>
				{/if}
			{/if}
		{:catch}
			<p class="dim">Data gagal dimuat. Coba muat ulang halaman.</p>
		{/await}
	</section>
{/key}

<style>
	.panel { flex: 2 1 560px; min-width: 0; background: var(--ink); color: var(--panel-ink); border-radius: 20px; padding: clamp(20px, 3vw, 36px); display: flex; flex-direction: column; gap: 24px; }
	header { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px; }
	h2 { margin: 0; font-family: var(--font-display); font-size: clamp(34px, 4.4vw, 58px); line-height: 1.04; letter-spacing: -0.01em; }
	header i { color: var(--panel-dim); font-size: 18px; }
	.chips { display: flex; flex-wrap: wrap; gap: 8px; }
	.chips span { padding: 5px 13px; border-radius: 999px; border: 1px solid #6b6396; font-size: 14px; }
	.grid { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; }
	.col { flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
	.bio { justify-content: flex-start; }
	figure { margin: 0; }
	figure img, video { width: 100%; border-radius: 12px; display: block; background: #000; }
	img { max-height: 340px; object-fit: cover; }
	figcaption, .dim { font-size: 13px; color: var(--panel-dim); margin-top: 6px; }
	.dim { font-size: 16px; margin: 0; }
	figcaption a { color: var(--panel-ink); }
	.more { align-self: flex-start; color: var(--panel-ink); font-size: 15px; text-underline-offset: 3px; }
	.more:hover { color: var(--yellow); }
	.nophoto { min-height: 220px; border-radius: 12px; background: #1d1740; display: grid; place-items: center; color: var(--panel-dim); }
	.desc { margin: 0; line-height: 1.65; font-size: 16.5px; }

	.dist-card {
		background: #1b153b;
		border: 1px solid #322a5c;
		border-radius: 16px;
		padding: clamp(14px, 2.2vw, 20px);
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.dist-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 16px;
	}
	.dist-title { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 12px; }
	.dist-title h3 { margin: 0; font-family: var(--font-display); font-size: 19px; font-weight: 600; color: var(--panel-ink); }
	.regions { font-size: 13px; color: var(--panel-dim); }
	.map-link {
		font-size: 13px;
		color: var(--yellow);
		text-decoration: none;
		padding: 5px 12px;
		border-radius: 999px;
		border: 1px solid rgb(253 231 37 / 0.35);
		transition: background 0.15s ease, border-color 0.15s ease;
	}
	.map-link:hover { background: rgb(253 231 37 / 0.12); border-color: var(--yellow); }

	.lbl { color: var(--panel-dim); font-size: 13px; }
	.vids { display: flex; flex-direction: column; gap: 10px; }

	.skel { display: flex; flex-direction: column; gap: 20px; }
	.skel-bar {
		border-radius: 12px;
		background: linear-gradient(100deg, #1d1740 30%, #2a2257 50%, #1d1740 70%);
		background-size: 200% 100%;
		animation: panel-shimmer 1.5s ease-in-out infinite;
	}
	.skel-spec { height: 240px; }
	.skel-photo { height: 240px; }
	.skel-line { height: 18px; border-radius: 6px; }
	.skel-line.short { width: 62%; }
	.skel-map { height: 240px; border-radius: 16px; }
	@keyframes panel-shimmer {
		0% { background-position: 100% 0; }
		100% { background-position: -100% 0; }
	}
</style>
