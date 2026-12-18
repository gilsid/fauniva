<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { browser, dev } from '$app/env';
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
	const canonical = $derived(`${page.url.origin}${page.url.pathname}`);
</script>

<svelte:head>
	<meta name="description" content="Ensiklopedia multimedia satwa Indonesia: foto, rekaman suara, spektrogram, video, peta persebaran, dan kuis tebak suara." />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Fauniva" />
	<meta property="og:title" content="Fauniva: Ensiklopedia Satwa Indonesia" />
	<meta property="og:description" content="Kenali satwa Indonesia lewat foto, suara, spektrogram, video, peta, dan kuis." />
	<meta property="og:url" content={canonical} />
</svelte:head>

<header>
	<a class="logo" href="/">Fauniva</a>
	<form method="GET" action="/" role="search">
		<label class="sr-only" for="q">Cari satwa</label>
		<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2" /><path d="M13 13l5 5" stroke="currentColor" stroke-width="2" /></svg>
		<input id="q" name="q" placeholder="Cari nama satwa atau nama ilmiah" value={page.url.pathname === '/' ? (page.url.searchParams.get('q') ?? '') : ''} />
	</form>
	<nav aria-label="Utama">
		<a href="/" class:on={page.url.pathname === '/'}>Daftar</a>
		<a href="/peta" class:on={page.url.pathname.startsWith('/peta')}>Peta</a>
		<a href="/kuis" class:on={page.url.pathname.startsWith('/kuis')}>Kuis suara</a>
	</nav>
</header>
<main>{@render children()}</main>
<footer>Data: iNaturalist, Xeno-canto, Wikipedia, Wikimedia Commons, dan GBIF. Atribusi dan lisensi setiap media tampil di bawahnya.</footer>

<style>
	header { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; padding: 24px clamp(16px, 4vw, 56px) 8px; }
	.logo { font-family: var(--font-display); font-weight: 700; font-size: 28px; text-decoration: none; margin-right: 8px; }
	form { flex: 1; min-width: 240px; position: relative; }
	form svg { position: absolute; left: 16px; top: 14px; }
	input { width: 100%; min-height: 48px; padding: 0 16px 0 46px; border: 2px solid var(--ink); background: #fff; border-radius: 999px; color: var(--ink); }
	nav { display: flex; gap: 4px; padding: 4px; border: 2px solid var(--ink); border-radius: 999px; }
	nav a { padding: 8px 18px; border-radius: 999px; text-decoration: none; }
	nav a.on { background: var(--ink); color: var(--panel-ink); }
	main { padding: 14px clamp(16px, 4vw, 56px) 32px; }
	footer { padding: 0 clamp(16px, 4vw, 56px) 40px; font-size: 13px; color: var(--ink-2); }
</style>
