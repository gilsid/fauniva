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

<a id="r-{s.slug}" {href} class="row" aria-current={selected ? 'true' : undefined} data-sveltekit-reset="false">
	<span class="thumb">
		{#if thumbs[s.slug]}
			<img src={thumbs[s.slug]} alt="" width="48" height="48" loading="lazy" decoding="async" />
		{/if}
	</span>
	<span class="txt">
		<b class="name" title={s.nama}>{s.nama}</b>
		<i class="sci" lang="la" title={s.latin}>{s.latin}</i>
		<span class="kicker" title="{s.tipe} · {s.pulau.join(', ')}">{s.tipe} · {s.pulau.join(', ')}</span>
	</span>
	{#if hasAudio}
		<span class="wave" aria-hidden="true">
			<svg width="18" height="18" viewBox="0 0 18 18" fill="none">
				<path d="M4 12V6M9 15V3M14 11V7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
			</svg>
		</span>
		<span class="sr-only">, ada rekaman suara</span>
	{:else}
		<span aria-hidden="true"></span>
	{/if}
</a>

<style>
	.row {
		display: grid;
		grid-template-columns: 48px minmax(0, 1fr) 20px;
		gap: var(--s-3);
		align-items: center;
		min-height: 72px;
		padding: var(--s-2) var(--s-3) var(--s-2) calc(var(--s-3) - 3px);
		border-left: 3px solid transparent;
		border-bottom: var(--bw) solid var(--rule);
		text-decoration: none;
		scroll-margin-top: 80px;
		content-visibility: auto;
		contain-intrinsic-size: auto 72px;
		transition: background-color 0.12s;
	}
	.row:hover { background: var(--paper-2); }
	.row[aria-current='true'], .row[aria-current='true']:hover {
		background: var(--accent-tint);
		border-left-color: var(--accent);
	}
	.thumb {
		width: 48px;
		height: 48px;
		border-radius: var(--r-s);
		overflow: hidden;
		background: var(--paper-2);
		display: block;
		flex: none;
	}
	.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.txt { min-width: 0; display: grid; gap: 2px; }
	.name {
		font-size: var(--t-base);
		font-weight: 700;
		line-height: 1.25;
		display: -webkit-box;
		line-clamp: 2;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.sci {
		font-size: var(--t-s);
		color: var(--ink-2);
		display: block;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.kicker {
		display: -webkit-box;
		line-clamp: 2;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.wave {
		color: var(--accent);
		display: grid;
		place-items: center;
	}
</style>
