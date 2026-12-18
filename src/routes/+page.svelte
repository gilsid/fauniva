<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { PULAU } from '#lib/data/species.ts';
	import SpeciesRow from '#lib/components/SpeciesRow.svelte';
	import Detail from '#lib/components/Detail.svelte';

	let { data } = $props();

	let isCompact = $state(false);
	onMount(() => {
		const mq = window.matchMedia('(max-width: 979px)');
		isCompact = mq.matches;
		const onChange = (e: MediaQueryListEvent) => (isCompact = e.matches);
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});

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

	const hasSel = $derived(page.url.searchParams.has('s'));
	const showReader = $derived(hasSel && !!data.selected);
	const detailIsPrimary = $derived(showReader || (!isCompact && !!data.selected));
	const idx = $derived(data.selected ? data.list.findIndex((x) => x.slug === data.selected!.slug) : -1);
	const prev = $derived(idx > 0 ? data.list[idx - 1] : null);
	const next = $derived(idx >= 0 && idx < data.list.length - 1 ? data.list[idx + 1] : null);
	const backHref = $derived(href({}) + (data.selected ? `#r-${data.selected.slug}` : ''));

	afterNavigate(({ type, from, to }) => {
		if (type === 'enter') return;
		const compactNow = window.matchMedia('(max-width: 979px)').matches;
		if (compactNow) {
			if (hasSel && data.selected) {
				window.scrollTo({ top: 0 });
				document.getElementById('plate-title')?.focus({ preventScroll: true });
			} else if (from?.url.searchParams.has('s') && !to?.url.searchParams.has('s')) {
				const prevSlug = from.url.searchParams.get('s');
				const row = prevSlug ? document.getElementById(`r-${prevSlug}`) : null;
				if (row) {
					row.scrollIntoView({ block: 'center' });
					row.focus({ preventScroll: true });
				}
			}
		} else if (to?.url.searchParams.has('s') && window.scrollY > 120) {
			window.scrollTo({ top: 0 });
		}
	});
</script>

<svelte:head>
	<title>{showReader && data.selected ? `${data.selected.nama} · Fauniva` : 'Fauniva · Ensiklopedia Satwa Indonesia'}</title>
</svelte:head>

<div class="layout" class:has-sel={showReader} class:empty-list={data.list.length === 0}>
	<aside class="catalog" aria-label="Daftar satwa">
		<div class="catalog-head">
			{#if detailIsPrimary}
				<h2 class="catalog-h">Daftar satwa</h2>
			{:else}
				<h1 class="catalog-h">Daftar satwa</h1>
			{/if}
			<span class="kicker" aria-live="polite" aria-atomic="true">
				{data.list.length} satwa{#if data.list.length !== data.totalCount} dari {data.totalCount}{/if}
			</span>
		</div>

		<div class="filters">
			<div class="strip island-strip" role="group" aria-label="Filter pulau">
				<a class="chip" aria-current={!data.pulau ? 'true' : undefined} href={href({ pulau: '' })} data-sveltekit-reset="false">Semua pulau</a>
				{#each PULAU as p}
					<a class="chip" aria-current={data.pulau === p ? 'true' : undefined} href={href({ pulau: p })} data-sveltekit-reset="false">{p}</a>
				{/each}
			</div>

			<div class="filter-row">
				<div class="seg" role="group" aria-label="Filter tipe satwa">
					<a href={href({ tipe: '' })} aria-current={!data.tipe ? 'true' : undefined} data-sveltekit-reset="false">Semua</a>
					<a href={href({ tipe: 'Burung' })} aria-current={data.tipe === 'Burung' ? 'true' : undefined} data-sveltekit-reset="false">Burung</a>
					<a href={href({ tipe: 'Mamalia' })} aria-current={data.tipe === 'Mamalia' ? 'true' : undefined} data-sveltekit-reset="false">Mamalia</a>
				</div>
				<a class="chip" aria-current={data.suara ? 'true' : undefined} href={href({ suara: !data.suara })} data-sveltekit-reset="false">
					{#if data.suara}
						<svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
							<path d="M4 12V6M9 15V3M14 11V7" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
						</svg>
					{/if}
					<span>Ada rekaman suara</span>
				</a>
			</div>
		</div>

		<div class="list-items">
			{#each data.list as s (s.slug)}
				<SpeciesRow
					{s}
					selected={s.slug === data.selected?.slug && (!isCompact || showReader)}
					thumbs={data.thumbs}
					hasAudio={data.hasAudio[s.slug]}
					href={href({ s: s.slug })}
				/>
			{:else}
				<p class="empty">Tidak ada satwa yang cocok. <a href="/">Tampilkan semua</a></p>
			{/each}
		</div>
	</aside>

	{#if data.selected && (!isCompact || showReader)}
		<div class="reader">
			<nav class="pager" aria-label="Navigasi satwa">
				<a class="back" href={backHref}>← Daftar</a>
				<span class="pager-name">{data.selected.nama}</span>
				{#if idx >= 0}
					<span class="pager-pos kicker">{idx + 1} / {data.list.length}</span>
				{/if}
				{#if prev}
					<a class="step" href={href({ s: prev.slug })} aria-label="Satwa sebelumnya: {prev.nama}" data-sveltekit-reset="false">
						<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
							<path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</a>
				{:else}
					<button type="button" class="step" disabled aria-label="Tidak ada satwa sebelumnya">
						<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
							<path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
				{/if}
				{#if next}
					<a class="step" href={href({ s: next.slug })} aria-label="Satwa berikutnya: {next.nama}" data-sveltekit-reset="false">
						<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
							<path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</a>
				{:else}
					<button type="button" class="step" disabled aria-label="Tidak ada satwa berikutnya">
						<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
							<path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
				{/if}
			</nav>
			<Detail
				species={data.selected}
				initialDetail={data.initialDetail}
				detail={data.detail}
				hasAudio={data.hasAudio[data.selected.slug]}
				eager={showReader || !isCompact}
			/>
		</div>
	{/if}
</div>

<style>
	.layout { display: grid; gap: var(--s-5); }
	.catalog-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--s-3);
		padding-bottom: var(--s-2);
		border-bottom: var(--bw) solid var(--rule);
		margin-bottom: var(--s-2);
	}
	.catalog-h {
		margin: 0;
		font: 600 var(--t-l)/1.15 var(--font-display);
		letter-spacing: -0.015em;
	}
	.filters { display: grid; gap: var(--s-2); padding-bottom: var(--s-3); border-bottom: var(--bw) solid var(--rule); }
	.filter-row { display: flex; flex-wrap: wrap; gap: var(--s-2); align-items: center; }
	.list-items { display: flex; flex-direction: column; }
	.empty { padding: var(--s-4) 0; margin: 0; color: var(--ink-2); }
	.empty a { color: var(--accent); font-weight: 700; }

	.reader { min-width: 0; }
	.pager { display: flex; align-items: center; gap: var(--s-2); }
	.pager .back,
	.pager .step {
		min-width: var(--tap);
		min-height: var(--tap);
		display: inline-grid;
		place-items: center;
		text-decoration: none;
		border: var(--bw) solid var(--rule-strong);
		border-radius: var(--r-s);
		color: var(--ink);
		background: var(--card);
		cursor: pointer;
		transition: background-color 0.12s;
	}
	.pager .back:hover,
	.pager .step:hover:not(:disabled) { background: var(--paper-2); }
	.pager .back { padding: 0 12px; font-size: var(--t-s); font-weight: 700; }
	.pager .step:disabled { opacity: 0.35; cursor: default; }
	.pager-name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 700;
		font-size: var(--t-s);
	}
	.pager-pos { flex: none; }

	@media (max-width: 979px) {
		.layout.has-sel .catalog,
		.layout:not(.has-sel) .reader {
			display: none;
		}
		/* Cegah kedipan sorotan baris pertama sebelum hidrasi onMount di HP tanpa ?s= */
		.layout:not(.has-sel) :global(.row[aria-current='true']) {
			background: transparent;
			border-left-color: transparent;
		}
		.layout:not(.has-sel) :global(.row[aria-current='true']:hover) {
			background: var(--paper-2);
		}
		.pager {
			position: sticky;
			top: 0;
			z-index: 10;
			margin: calc(-1 * var(--s-5)) calc(-1 * var(--gutter)) var(--s-3);
			padding: var(--s-2) var(--gutter);
			background: var(--paper);
			border-bottom: var(--bw) solid var(--rule);
		}
		.pager-pos { display: none; }
	}

	@media (min-width: 980px) {
		.layout {
			grid-template-columns: minmax(320px, 376px) minmax(0, 1fr);
			align-items: start;
			gap: var(--s-6);
		}
		.layout.empty-list {
			grid-template-columns: minmax(0, 560px);
		}
		.catalog {
			position: sticky;
			top: var(--s-4);
			max-height: calc(100dvh - 2 * var(--s-4));
			display: flex;
			flex-direction: column;
		}
		/* 1 baris horizontal + scrollbar tipis nyata (Firefox & WebKit) + padding 6px agar focus outline utuh */
		.island-strip {
			margin-inline: 0;
			padding: 6px;
			mask-image: none;
			scrollbar-width: thin;
			scrollbar-color: var(--rule-strong) transparent;
		}
		.island-strip::-webkit-scrollbar {
			display: block;
			height: 6px;
		}
		.island-strip::-webkit-scrollbar-track { background: transparent; }
		.island-strip::-webkit-scrollbar-thumb {
			background: var(--rule-strong);
			border-radius: 3px;
		}
		.list-items {
			flex: 1;
			overflow-y: auto;
			overscroll-behavior: contain;
			scrollbar-width: thin;
			scrollbar-color: var(--rule-strong) transparent;
			margin-right: calc(-1 * var(--s-2));
			padding-right: var(--s-2);
		}
		.pager .back, .pager-name { display: none; }
		.pager { justify-content: flex-end; margin-bottom: var(--s-3); gap: var(--s-2); }
		.pager-pos { margin-right: var(--s-1); }
	}
</style>
