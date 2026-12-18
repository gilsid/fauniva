<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { browser, dev } from '$app/env';
	import { PULAU } from '#lib/data/species.ts';
	import Logo from '#lib/components/Logo.svelte';
	import { inject, pageview } from '@vercel/analytics';
	import { injectSpeedInsights } from '@vercel/speed-insights/sveltekit-next';

	if (browser) {
		inject(
			{
				mode: dev ? 'development' : 'production',
				disableAutoTrack: true,
				framework: 'sveltekit',
				basePath: import.meta.env.VITE_VERCEL_OBSERVABILITY_BASEPATH
			},
			import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG
		);
		injectSpeedInsights();
	}

	$effect(() => {
		if (page.route.id) {
			pageview({ route: page.route.id, path: page.url.pathname });
		}
	});

	let { children } = $props();
	const isDaftar = $derived(page.url.pathname === '/');
	const isPeta = $derived(page.url.pathname.startsWith('/peta'));
	const isKuis = $derived(page.url.pathname.startsWith('/kuis'));

	const pageData = $derived(
		page.data as {
			selected?: { slug: string; nama: string; latin: string } | null;
			initialSpecies?: { slug: string; nama: string } | null;
			initialPulau?: string;
		}
	);
	const selectedSpecies = $derived(
		isDaftar && page.url.searchParams.has('s') ? (pageData.selected ?? null) : null
	);
	const canonical = $derived.by(() => {
		if (selectedSpecies) return `${page.url.origin}/?s=${encodeURIComponent(selectedSpecies.slug)}`;
		if (isPeta && pageData.initialSpecies) {
			return `${page.url.origin}/peta?s=${encodeURIComponent(pageData.initialSpecies.slug)}`;
		}
		if (isPeta && pageData.initialPulau) {
			return `${page.url.origin}/peta?pulau=${encodeURIComponent(pageData.initialPulau)}`;
		}
		return `${page.url.origin}${page.url.pathname}`;
	});
	const ogTitle = $derived.by(() => {
		if (selectedSpecies) return `${selectedSpecies.nama} · Fauniva`;
		if (isPeta && pageData.initialSpecies) return `Peta ${pageData.initialSpecies.nama} · Fauniva`;
		if (isPeta && pageData.initialPulau) return `Peta ${pageData.initialPulau} · Fauniva`;
		if (isPeta) return 'Peta persebaran · Fauniva';
		if (isKuis) return 'Kuis rekaman suara · Fauniva';
		return 'Fauniva · Ensiklopedia Satwa Indonesia';
	});

	// Inisialisasi langsung dari URL agar SSR merender nilai pencarian & tombol hapus tanpa kedipan hidrasi.
	let query = $state(page.url.pathname === '/' ? (page.url.searchParams.get('q') ?? '') : '');
	let searchInput = $state<HTMLInputElement>();
	$effect(() => {
		query = isDaftar ? (page.url.searchParams.get('q') ?? '') : '';
	});

	const rawPulau = $derived(isDaftar ? (page.url.searchParams.get('pulau') ?? '') : '');
	const activePulau = $derived((PULAU as readonly string[]).includes(rawPulau) ? rawPulau : '');
	const rawTipe = $derived(isDaftar ? (page.url.searchParams.get('tipe') ?? '') : '');
	const activeTipe = $derived(rawTipe === 'Burung' || rawTipe === 'Mamalia' ? rawTipe : '');
	const activeSuara = $derived(isDaftar && page.url.searchParams.get('suara') === '1');

	function clearSearch() {
		query = '';
		searchInput?.focus();
		if (!isDaftar) return;
		const p = new URLSearchParams();
		if (activePulau) p.set('pulau', activePulau);
		if (activeTipe) p.set('tipe', activeTipe);
		if (activeSuara) p.set('suara', '1');
		const qs = p.toString();
		void goto(qs ? `/?${qs}` : '/', { reset: false });
	}
</script>

<svelte:head>
	<meta name="description" content="Ensiklopedia multimedia satwa Indonesia: foto, rekaman suara, spektrogram, video, peta persebaran, dan kuis rekaman suara." />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Fauniva" />
	<meta property="og:title" content={ogTitle} />
	<meta property="og:description" content="Kenali satwa Indonesia lewat foto, rekaman suara, spektrogram, video, peta persebaran, dan kuis." />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content="{page.url.origin}/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Logo Fauniva: Ensiklopedia Satwa Indonesia" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={ogTitle} />
	<meta name="twitter:image" content="{page.url.origin}/og-image.png" />
</svelte:head>

<a class="skip-link" href="#main-content">Lewati ke konten utama</a>

<header class="masthead" class:no-search={isKuis}>
	<a class="wordmark" href="/">
		<Logo size={42} eager class="brand-mark" />
		<span class="wordmark-text">
			<span class="brand">Fauniva</span>
			<span class="kicker tagline">Ensiklopedia Satwa Indonesia</span>
		</span>
	</a>

	{#if !isKuis}
		<form method="GET" action="/" role="search" class="search" data-sveltekit-reset="false">
			<label class="sr-only" for="q">Cari satwa</label>
			<svg class="search-icon" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
				<circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="1.8" />
				<path d="M13 13l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
			</svg>
			<input
				bind:this={searchInput}
				id="q"
				name="q"
				type="search"
				enterkeyhint="search"
				autocomplete="off"
				placeholder="Cari nama satwa atau nama ilmiah"
				bind:value={query}
			/>
			{#if activePulau}<input type="hidden" name="pulau" value={activePulau} />{/if}
			{#if activeTipe}<input type="hidden" name="tipe" value={activeTipe} />{/if}
			{#if activeSuara}<input type="hidden" name="suara" value="1" />{/if}
			{#if query}
				<button type="button" class="clear-btn" onclick={clearSearch} aria-label="Hapus pencarian">
					<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
						<path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
					</svg>
				</button>
			{/if}
		</form>
	{/if}

	<nav class="top" aria-label="Navigasi utama">
		<a href="/" aria-current={isDaftar ? 'page' : undefined} data-sveltekit-preload-data="hover">Daftar</a>
		<a href="/peta" aria-current={isPeta ? 'page' : undefined} data-sveltekit-preload-data="hover">Peta</a>
		<a href="/kuis" aria-current={isKuis ? 'page' : undefined}>Kuis</a>
	</nav>
</header>

<main id="main-content" tabindex="-1">{@render children()}</main>

<footer>
	<Logo size={24} class="foot-mark" />
	<span>Data: iNaturalist, Xeno-canto, Wikipedia, Wikimedia Commons, dan GBIF. Atribusi dan lisensi setiap media tampil di bawahnya.</span>
</footer>

<nav class="tabbar" aria-label="Navigasi bawah">
	<a href="/" aria-current={isDaftar ? 'page' : undefined}>
		<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
			<path d="M3 5h14M3 10h14M3 15h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
		</svg>
		<span>Daftar</span>
	</a>
	<a href="/peta" aria-current={isPeta ? 'page' : undefined}>
		<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
			<path d="M10 17.5s5.5-5.1 5.5-9.5a5.5 5.5 0 1 0-11 0c0 4.4 5.5 9.5 5.5 9.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
			<circle cx="10" cy="8" r="2" stroke="currentColor" stroke-width="1.8" />
		</svg>
		<span>Peta</span>
	</a>
	<a href="/kuis" aria-current={isKuis ? 'page' : undefined}>
		<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
			<path d="M3.5 11.5v-1a6.5 6.5 0 0 1 13 0v1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
			<rect x="2.5" y="11" width="3.5" height="5.5" rx="1.5" stroke="currentColor" stroke-width="1.8" />
			<rect x="14" y="11" width="3.5" height="5.5" rx="1.5" stroke="currentColor" stroke-width="1.8" />
		</svg>
		<span>Kuis</span>
	</a>
</nav>

<style>
	.masthead {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--s-3) var(--s-5);
		padding: var(--s-4) var(--gutter);
		border-bottom: var(--bw-strong) solid var(--ink);
	}
	.masthead.no-search { grid-template-columns: 1fr auto; }
	.wordmark {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-height: var(--tap);
		text-decoration: none;
		justify-self: start;
	}
	.wordmark-text { display: flex; flex-direction: column; gap: 2px; }
	.brand {
		font-family: var(--font-display);
		font-weight: 600;
		font-size: 26px;
		line-height: 1.05;
		letter-spacing: -0.015em;
	}
	.tagline { font-size: var(--t-xs); }
	.search { position: relative; width: 100%; max-width: 560px; justify-self: center; }
	.search-icon {
		position: absolute;
		left: 14px;
		top: 50%;
		transform: translateY(-50%);
		color: var(--ink-3);
		pointer-events: none;
	}
	.search input[type='search'] {
		width: 100%;
		min-height: var(--tap);
		padding: 0 44px 0 42px;
		border: var(--bw) solid var(--rule-strong);
		border-radius: var(--r-s);
		background: var(--card);
		color: var(--ink);
		font-size: var(--t-base);
	}
	.search input[type='search']::-webkit-search-cancel-button { appearance: none; }
	.search input::placeholder { color: var(--ink-3); }
	.search input:focus { border-color: var(--accent); }
	.clear-btn {
		position: absolute;
		right: 0;
		top: 50%;
		transform: translateY(-50%);
		width: var(--tap);
		height: var(--tap);
		border: 0;
		background: transparent;
		color: var(--ink-2);
		display: grid;
		place-items: center;
		cursor: pointer;
		border-radius: var(--r-s);
	}
	.clear-btn:hover { color: var(--ink); }

	nav.top { display: flex; align-items: center; gap: var(--s-2); }
	nav.top a {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		padding: 0 12px;
		text-decoration: none;
		color: var(--ink-2);
		border-bottom: 2px solid transparent;
		transition: color 0.12s, border-color 0.12s;
	}
	nav.top a:hover { color: var(--ink); }
	nav.top a[aria-current='page'] {
		color: var(--ink);
		border-bottom-color: var(--ink);
		font-weight: 700;
	}

	main { padding: var(--s-5) var(--gutter) var(--s-7); }
	main:focus:not(:focus-visible) { outline: none; }

	footer {
		border-top: var(--bw) solid var(--rule);
		padding: var(--s-4) var(--gutter) calc(var(--s-6) + var(--tabbar-h) + env(safe-area-inset-bottom));
		font-size: var(--t-caption);
		color: var(--ink-2);
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}

	.tabbar { display: none; }

	@media (min-width: 640px) and (max-width: 819px) {
		.masthead:not(.no-search) { grid-template-columns: 1fr auto; }
		.masthead:not(.no-search) .search { grid-column: 1 / -1; grid-row: 2; max-width: none; }
	}

	@media (max-width: 639px) {
		.masthead { grid-template-columns: 1fr; gap: var(--s-3); padding: var(--s-3) var(--gutter); }
		.wordmark :global(.brand-mark) { width: auto; height: 34px; }
		.tagline, nav.top { display: none; }
		.search { max-width: none; }
		.tabbar {
			position: fixed;
			inset: auto 0 0;
			z-index: 20;
			display: grid;
			grid-template-columns: repeat(3, 1fr);
			min-height: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
			padding: var(--s-1) 0 calc(var(--s-1) + env(safe-area-inset-bottom));
			background: var(--card);
			border-top: var(--bw) solid var(--rule);
			box-shadow: 0 -1px 0 rgb(0 0 0 / 0.03);
		}
		.tabbar a {
			display: grid;
			place-content: center;
			justify-items: center;
			gap: 2px;
			min-height: var(--tap);
			text-decoration: none;
			font-size: var(--t-xs);
			color: var(--ink-2);
		}
		.tabbar a[aria-current='page'] { color: var(--accent); font-weight: 700; }
	}
</style>
