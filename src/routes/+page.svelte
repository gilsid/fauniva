<script lang="ts">
	import { PULAU } from '#lib/data/species.ts';
	import SpeciesRow from '#lib/components/SpeciesRow.svelte';
	import Detail from '#lib/components/Detail.svelte';
	let { data } = $props();

	function href(o: { s?: string; pulau?: string; tipe?: string; suara?: boolean }) {
		const p = new URLSearchParams();
		if (data.q) p.set('q', data.q);
		const pulau = o.pulau ?? data.pulau;
		if (pulau) p.set('pulau', pulau);
		const tipe = o.tipe ?? data.tipe;
		if (tipe) p.set('tipe', tipe);
		const suara = o.suara ?? data.suara;
		if (suara) p.set('suara', '1');
		if (o.s) p.set('s', o.s);
		const qs = p.toString();
		return qs ? `/?${qs}` : '/';
	}
</script>

<svelte:head><title>Fauniva · Ensiklopedia Satwa Indonesia</title></svelte:head>

<div class="filters">
	<div class="chips" role="group" aria-label="Filter pulau">
		<a class="chip" class:on={!data.pulau} href={href({ pulau: '' })} data-sveltekit-noscroll>Semua pulau</a>
		{#each PULAU as p}<a class="chip" class:on={data.pulau === p} href={href({ pulau: p })} data-sveltekit-noscroll>{p}</a>{/each}
	</div>
	<div class="chips sub-chips" role="group" aria-label="Filter tipe dan rekaman suara">
		<a class="chip tipe" class:on={data.tipe === 'Burung'} href={href({ tipe: data.tipe === 'Burung' ? '' : 'Burung' })} data-sveltekit-noscroll>Burung</a>
		<a class="chip tipe" class:on={data.tipe === 'Mamalia'} href={href({ tipe: data.tipe === 'Mamalia' ? '' : 'Mamalia' })} data-sveltekit-noscroll>Mamalia</a>
		<a class="chip sound" class:on={data.suara} href={href({ suara: !data.suara })} data-sveltekit-noscroll>Ada rekaman suara</a>
	</div>
</div>

<div class="layout">
	<aside class="list" aria-label="Daftar satwa">
		<div class="head">
			<b>{data.list.length} satwa{#if data.list.length !== data.totalCount} <small>dari {data.totalCount}</small>{/if}</b>
			<span>Pilih untuk melihat</span>
		</div>
		<div class="list-items">
			{#each data.list as s (s.slug)}
				<SpeciesRow
					{s}
					selected={s.slug === data.selected?.slug}
					thumbs={data.thumbs}
					hasAudio={data.hasAudio[s.slug]}
					href={href({ s: s.slug })}
				/>
			{:else}
				<p class="empty">Tidak ada satwa yang cocok. <a href="/">Tampilkan semua</a></p>
			{/each}
		</div>
	</aside>
	{#if data.selected}<Detail species={data.selected} detail={data.detail} />{/if}
</div>

<style>
	.filters { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
	.chips { display: flex; flex-wrap: wrap; gap: 8px; }
	.chip {
		min-height: 38px;
		display: inline-flex;
		align-items: center;
		padding: 0 15px;
		border-radius: 999px;
		border: 2px solid var(--ink);
		text-decoration: none;
		font-size: 14.5px;
		transition: background 0.12s ease, color 0.12s ease;
	}
	.chip:hover { background: rgb(20 16 42 / 0.08); }
	.chip.on, .chip.on:hover { background: var(--ink); color: var(--panel-ink); }
	.chip.tipe { border-color: #5b557a; color: var(--ink); }
	.chip.tipe.on, .chip.tipe.on:hover { border-color: var(--ink); background: var(--ink); color: var(--panel-ink); }
	.chip.sound { border-color: var(--teal); color: var(--teal); }
	.chip.sound:hover { background: rgb(33 144 140 / 0.1); }
	.chip.sound.on, .chip.sound.on:hover { background: var(--teal); color: #fff; }

	.layout { display: flex; flex-wrap: wrap; gap: 28px; align-items: flex-start; }
	.list {
		flex: 1 1 330px;
		max-width: 430px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		background: rgb(255 255 255 / 0.5);
		border: 1px solid rgb(20 16 42 / 0.1);
		border-radius: 18px;
		padding: 12px 8px 8px;
	}
	.head { display: flex; justify-content: space-between; align-items: baseline; padding: 2px 10px 8px; color: var(--ink-2); font-size: 14px; border-bottom: 1px solid rgb(20 16 42 / 0.08); }
	.head b { color: var(--ink); font-size: 15px; }
	.head small { font-weight: 400; color: var(--ink-2); }
	.list-items {
		display: flex;
		flex-direction: column;
		gap: 2px;
		max-height: 300px;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding-right: 2px;
		scrollbar-width: thin;
		scrollbar-color: #9ba8a1 transparent;
	}
	.empty { padding: 12px; margin: 0; }

	@media (min-width: 980px) {
		.list { position: sticky; top: 16px; }
		.list-items { max-height: calc(100vh - 150px); }
	}
	@media (max-width: 979px) {
		.list { max-width: none; width: 100%; }
	}
</style>
