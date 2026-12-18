<script lang="ts">
	import type { Species } from '#lib/data/species.ts';
	let {
		s,
		selected,
		thumbs,
		hasAudio = true,
		href
	}: {
		s: Species;
		selected: boolean;
		thumbs: Record<string, string>;
		hasAudio?: boolean;
		href: string;
	} = $props();
</script>

<a {href} class="row" class:sel={selected} aria-current={selected ? 'true' : undefined} data-sveltekit-noscroll>
	<span class="thumb">
		{#if thumbs[s.slug]}
			<img src={thumbs[s.slug]} alt="" width="56" height="56" loading="lazy" decoding="async" />
		{/if}
	</span>
	<span class="txt">
		<b>{s.nama}</b>
		<i>{s.latin}</i>
		<span>{s.tipe} · {s.pulau.join(', ')}</span>
	</span>
	<span class="go" class:silent={!hasAudio} aria-hidden="true" title={hasAudio ? 'Ada rekaman suara' : 'Lihat detail'}>
		{#if hasAudio}
			<svg width="13" height="15" viewBox="0 0 14 16"><path d="M2 1l11 7-11 7z" /></svg>
		{:else}
			<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
		{/if}
	</span>
</a>

<style>
	.row {
		display: grid;
		grid-template-columns: 52px 1fr 36px;
		gap: 12px;
		align-items: center;
		padding: 9px 10px;
		border-radius: 12px;
		text-decoration: none;
		transition: background 0.12s ease;
	}
	.row:hover { background: #dae3dd; }
	.sel, .sel:hover { background: var(--teal-tint); }
	.thumb { width: 52px; height: 52px; border-radius: 8px; overflow: hidden; background: #c9d8cf; display: block; flex: none; }
	.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.txt { display: flex; flex-direction: column; min-width: 0; }
	b { font-size: 16px; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	i, .txt span { font-size: 13px; color: var(--ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.go { width: 36px; height: 36px; border-radius: 50%; background: var(--ink); display: grid; place-items: center; flex: none; }
	.go svg { fill: var(--yellow); }
	.go.silent { background: transparent; border: 1.5px solid #96a39c; color: var(--ink-2); }
	.go.silent svg { fill: none; }
</style>
