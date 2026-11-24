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
			<p class="dim">Memuat suara, foto, dan peta…</p>
		{:then d}
			{#if d}
				<Player recs={d.recs} />
				<div class="grid">
					<div class="col">
						{#if d.taxon?.photo}
							<figure>
								<img src={d.taxon.photo.url} alt={species.nama} />
								<figcaption>Foto: {d.taxon.photo.attribution ?? 'iNaturalist'}{#if licLabel(d.taxon.photo.license)} · {licLabel(d.taxon.photo.license)}{/if} · iNaturalist</figcaption>
							</figure>
						{:else}<div class="nophoto">Foto belum tersedia</div>{/if}
					</div>
					<div class="col">
						{#if d.wiki}<p class="desc">{d.wiki.text}</p><a class="more" href={d.wiki.url} target="_blank" rel="noopener noreferrer">Baca di Wikipedia ({d.wiki.lang.toUpperCase()})</a>{/if}
						<div class="lbl">Persebaran</div>
						<DistMap map={d.map} />
					</div>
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
	.panel { flex: 2 1 560px; min-width: 0; background: var(--ink); color: var(--panel-ink); border-radius: 20px; padding: clamp(20px, 3vw, 36px); display: flex; flex-direction: column; gap: 22px; }
	header { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px; }
	h2 { margin: 0; font-family: var(--font-display); font-size: clamp(40px, 5vw, 64px); line-height: 1; letter-spacing: -0.01em; }
	header i { color: var(--panel-dim); font-size: 18px; }
	.chips { display: flex; flex-wrap: wrap; gap: 8px; } .chips span { padding: 6px 14px; border-radius: 999px; border: 1px solid #6b6396; }
	.grid { display: flex; flex-wrap: wrap; gap: 24px; } .col { flex: 1 1 260px; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
	figure { margin: 0; } figure img, video { width: 100%; border-radius: 12px; display: block; background: #000; }
	img { max-height: 340px; object-fit: cover; }
	figcaption, .dim { font-size: 13px; color: var(--panel-dim); margin-top: 6px; } .dim { font-size: 16px; margin: 0; }
	figcaption a, .more { color: var(--panel-ink); }
	.nophoto { min-height: 200px; border-radius: 12px; background: #1d1740; display: grid; place-items: center; color: var(--panel-dim); }
	.desc { margin: 0; line-height: 1.6; font-size: 17px; }
	.lbl { color: var(--panel-dim); font-size: 13px; }
	.vids { display: flex; flex-direction: column; gap: 10px; }
</style>
