<script lang="ts">
	import type { Species } from '#lib/data/species.ts';
	let { s, selected, thumbs, href }: { s: Species; selected: boolean; thumbs: Record<string, string>; href: string } = $props();
</script>

<a {href} class="row" class:sel={selected} aria-current={selected ? 'true' : undefined} data-sveltekit-noscroll>
	<span class="thumb">{#if thumbs[s.slug]}<img src={thumbs[s.slug]} alt="" width="56" height="56" loading="lazy" />{/if}</span>
	<span class="txt"><b>{s.nama}</b><i>{s.latin}</i><span>{s.pulau.join(', ')}</span></span>
	<span class="go" aria-hidden="true"><svg width="14" height="16" viewBox="0 0 14 16"><path d="M2 1l11 7-11 7z" /></svg></span>
</a>

<style>
	.row { display: grid; grid-template-columns: 56px 1fr 40px; gap: 12px; align-items: center; padding: 10px 12px; border-radius: 12px; text-decoration: none; }
	.row:hover { background: #dae3dd; }
	.sel, .sel:hover { background: var(--teal-tint); }
	.thumb { width: 56px; height: 56px; border-radius: 8px; overflow: hidden; background: #c9d8cf; display: block; }
	.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.txt { display: flex; flex-direction: column; min-width: 0; }
	b { font-size: 17px; } i, .txt span { font-size: 14px; color: var(--ink-2); }
	.go { width: 40px; height: 40px; border-radius: 50%; background: var(--ink); display: grid; place-items: center; }
	.go svg { fill: var(--yellow); }
</style>
