<script lang="ts">
	import { PULAU } from '#lib/data/species.ts';
	import SpeciesRow from '#lib/components/SpeciesRow.svelte';
	import Detail from '#lib/components/Detail.svelte';
	let { data } = $props();

	function href(o: { s?: string; pulau?: string; suara?: boolean }) {
		const p = new URLSearchParams();
		if (data.q) p.set('q', data.q);
		const pulau = o.pulau ?? data.pulau;
		if (pulau) p.set('pulau', pulau);
		const suara = o.suara ?? data.suara;
		if (suara) p.set('suara', '1');
		if (o.s) p.set('s', o.s);
		const qs = p.toString();
		return qs ? `/?${qs}` : '/';
	}
</script>

<svelte:head><title>Fauniva · Ensiklopedia Satwa Indonesia</title></svelte:head>

<div class="chips" role="group" aria-label="Filter pulau">
	<a class="chip" class:on={!data.pulau} href={href({ pulau: '' })} data-sveltekit-noscroll>Semua pulau</a>
	{#each PULAU as p}<a class="chip" class:on={data.pulau === p} href={href({ pulau: p })} data-sveltekit-noscroll>{p}</a>{/each}
	<a class="chip sound" class:on={data.suara} href={href({ suara: !data.suara })} data-sveltekit-noscroll>Ada suara</a>
</div>

<div class="layout">
	<div class="list">
		<div class="head"><b>{data.list.length} satwa</b><span>Pilih untuk memutar</span></div>
		{#each data.list as s (s.slug)}
			<SpeciesRow {s} selected={s.slug === data.selected?.slug} thumbs={data.thumbs} href={href({ s: s.slug })} />
		{:else}
			<p class="empty">Tidak ada satwa yang cocok. <a href="/">Tampilkan semua</a></p>
		{/each}
	</div>
	{#if data.selected}<Detail species={data.selected} detail={data.detail} />{/if}
</div>

<style>
	.chips { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
	.chip { min-height: 40px; display: inline-flex; align-items: center; padding: 0 16px; border-radius: 999px; border: 2px solid var(--ink); text-decoration: none; }
	.chip.on { background: var(--ink); color: var(--panel-ink); }
	.chip.sound { border-color: var(--teal); color: var(--teal); }
	.chip.sound.on { background: var(--teal); color: #fff; }
	.layout { display: flex; flex-wrap: wrap; gap: 28px; align-items: flex-start; }
	.list { flex: 1 1 340px; max-width: 460px; display: flex; flex-direction: column; gap: 2px; }
	.head { display: flex; justify-content: space-between; padding: 0 12px 8px; color: var(--ink-2); } .head b { color: var(--ink); }
	.empty { padding: 12px; }
</style>
