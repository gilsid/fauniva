<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { MapPoint, MapData } from '#lib/types.ts';
	import DistMap from './DistMap.svelte';

	let { points, pulau = '', slug = '' }: { points: MapPoint[]; pulau?: string; slug?: string } = $props();

	let host = $state<HTMLDivElement>();
	let webgl = $state(true);
	let map = $state<import('maplibre-gl').Map | null>(null);
	let lib = $state<typeof import('maplibre-gl') | null>(null);
	let loaded = $state(false);
	let activePopup: import('maplibre-gl').Popup | null = null;

	const visible = $derived(
		points.filter(
			(p) => (!slug || p.slug === slug) && (!pulau || (p.pulau as string[]).includes(pulau))
		)
	);

	const fallbackMap = $derived<MapData>({
		points: visible.map((p): [number, number] => [p.lat, p.lng]),
		count: visible.length
	});

	const geojson = $derived({
		type: 'FeatureCollection' as const,
		features: visible.map((p) => ({
			type: 'Feature' as const,
			geometry: { type: 'Point' as const, coordinates: [p.lng, p.lat] as [number, number] },
			properties: {
				slug: p.slug,
				nama: p.nama,
				tipe: p.tipe,
				pulau: p.pulau.join(', ')
			}
		}))
	});

	const ID_LOCALE: Record<string, string> = {
		'NavigationControl.ZoomIn': 'Perbesar peta',
		'NavigationControl.ZoomOut': 'Perkecil peta',
		'NavigationControl.ResetBearing': 'Atur ulang arah utara',
		'Popup.Close': 'Tutup informasi titik',
		'AttributionControl.ToggleAttribution': 'Tampilkan atribusi peta',
		'CooperativeGesturesHandler.WindowsHelpText': 'Gunakan Ctrl + gulir untuk memperbesar peta',
		'CooperativeGesturesHandler.MacHelpText': 'Gunakan ⌘ + gulir untuk memperbesar peta',
		'CooperativeGesturesHandler.MobileHelpText': 'Gunakan dua jari untuk menggeser peta'
	};

	function bindSpaLink(a: HTMLAnchorElement, href: string) {
		a.href = href;
		a.addEventListener('click', (ev) => {
			if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
			ev.preventDefault();
			activePopup?.remove();
			activePopup = null;
			void goto(href, { reset: href.startsWith('/?') });
		});
	}

	onMount(() => {
		let disposed = false;
		let timeoutId: ReturnType<typeof setTimeout> | null = null;

		(async () => {
			// MapLibre butuh DOM dan WebGL2. Jangan jalankan di SSR.
			if (!('WebGL2RenderingContext' in window)) {
				webgl = false;
				return;
			}
			try {
				const [module, worker] = await Promise.all([
					import('maplibre-gl'),
					import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'),
					import('maplibre-gl/dist/maplibre-gl.css')
				]);
				if (disposed || !host) return;

				module.setWorkerUrl(worker.default);
				lib = module;
				const m = new module.Map({
					container: host,
					style: 'https://tiles.openfreemap.org/styles/positron',
					center: [118, -2],
					zoom: 4,
					minZoom: 3,
					maxZoom: 12,
					locale: ID_LOCALE,
					cooperativeGestures: window.matchMedia('(pointer: coarse)').matches
				});
				m.addControl(new module.NavigationControl({ showCompass: false }), 'top-right');
				m.fitBounds(new module.LngLatBounds([94, -12], [142, 7]), { padding: 24, duration: 0 });

				// Jika tile style gagal dimuat dalam 5 detik, turun dengan mulus ke peta SVG atlas.
				timeoutId = setTimeout(() => {
					if (!disposed && !loaded) {
						m.remove();
						map = null;
						webgl = false;
					}
				}, 5000);

				m.on('error', () => {
					if (!disposed && !loaded) {
						if (timeoutId) clearTimeout(timeoutId);
						m.remove();
						map = null;
						webgl = false;
					}
				});

				m.on('load', () => {
					if (disposed || !host) return;
					if (timeoutId) clearTimeout(timeoutId);
					const cs = getComputedStyle(host);
					const stamp = cs.getPropertyValue('--stamp').trim() || '#a63815';
					const card = cs.getPropertyValue('--card').trim() || '#fbf8f1';

					m.addSource('satwa-points', {
						type: 'geojson',
						data: geojson
					});
					m.addLayer({
						id: 'satwa-halo',
						type: 'circle',
						source: 'satwa-points',
						paint: {
							'circle-radius': 9,
							'circle-color': stamp,
							'circle-opacity': 0.18
						}
					});
					m.addLayer({
						id: 'satwa-dots',
						type: 'circle',
						source: 'satwa-points',
						paint: {
							'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 4.5, 8, 7],
							'circle-color': stamp,
							'circle-stroke-color': card,
							'circle-stroke-width': 1.5
						}
					});
					// Area sentuh transparan lebih besar agar titik mudah diketuk jari di HP.
					m.addLayer({
						id: 'satwa-hit',
						type: 'circle',
						source: 'satwa-points',
						paint: {
							'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 15, 8, 18],
							'circle-opacity': 0
						}
					});

					m.on('mouseenter', 'satwa-hit', () => {
						m.getCanvas().style.cursor = 'pointer';
					});
					m.on('mouseleave', 'satwa-hit', () => {
						m.getCanvas().style.cursor = '';
					});
					m.on('click', 'satwa-hit', (e) => {
						const features = e.features ?? [];
						const first = features[0];
						if (!first || first.geometry.type !== 'Point') return;
						const [lng, lat] = first.geometry.coordinates as [number, number];

						// Kumpulkan seluruh satwa unik jika beberapa titik pengamatan bertumpuk di lokasi sama.
						const seenSlugs = new Set<string>();
						const allUnique: Array<{ slug?: string; nama?: string; tipe?: string; pulau?: string }> = [];
						for (const f of features) {
							const p = f.properties as { slug?: string; nama?: string; tipe?: string; pulau?: string };
							const key = p.slug ?? p.nama ?? '';
							if (!key || seenSlugs.has(key)) continue;
							seenSlugs.add(key);
							allUnique.push(p);
						}
						const uniqueProps = allUnique.slice(0, 6);
						const extraCount = allUnique.length - uniqueProps.length;

						const content = document.createElement('div');
						content.className = 'pop-list';

						for (const props of uniqueProps) {
							const item = document.createElement('div');
							item.className = 'pop-item';

							const name = document.createElement('strong');
							name.className = 'pop-name';
							name.textContent = props.nama ?? '';
							const meta = document.createElement('div');
							meta.className = 'pop-meta';
							meta.textContent = `${props.tipe ?? ''} · ${props.pulau ?? ''}`;
							item.append(name, meta);

							if (props.slug) {
								const actions = document.createElement('div');
								actions.className = 'pop-actions';

								const detailLink = document.createElement('a');
								detailLink.className = 'pop-link';
								detailLink.textContent = 'Buka detail satwa →';
								bindSpaLink(detailLink, `/?s=${encodeURIComponent(props.slug)}`);
								actions.append(detailLink);

								if (slug !== props.slug) {
									const filterLink = document.createElement('a');
									filterLink.className = 'pop-filter';
									filterLink.textContent = 'Filter di peta';
									const filterHref = pulau
										? `/peta?pulau=${encodeURIComponent(pulau)}&s=${encodeURIComponent(props.slug)}`
										: `/peta?s=${encodeURIComponent(props.slug)}`;
									bindSpaLink(filterLink, filterHref);
									actions.append(filterLink);
								}

								item.append(actions);
							}
							content.append(item);
						}

						if (extraCount > 0) {
							const more = document.createElement('div');
							more.className = 'pop-more';
							more.textContent = `dan ${extraCount} satwa lainnya di lokasi ini`;
							content.append(more);
						}

						activePopup?.remove();
						activePopup = new module.Popup({ offset: 10 }).setLngLat([lng, lat]).setDOMContent(content).addTo(m);
					});

					loaded = true;
				});

				map = m;
			} catch {
				webgl = false;
			}
		})();

		return () => {
			disposed = true;
			if (timeoutId) clearTimeout(timeoutId);
			activePopup?.remove();
			activePopup = null;
			map?.remove();
			map = null;
		};
	});

	$effect(() => {
		const m = map, maplib = lib, data = geojson, list = visible, targetSlug = slug, targetPulau = pulau;
		if (!m || !maplib || !loaded) return;

		activePopup?.remove();
		activePopup = null;

		const src = m.getSource('satwa-points') as import('maplibre-gl').GeoJSONSource | undefined;
		src?.setData(data);

		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const duration = reduceMotion ? 0 : 400;

		if ((targetSlug || targetPulau) && list.length > 0) {
			const bounds = new maplib.LngLatBounds([list[0].lng, list[0].lat], [list[0].lng, list[0].lat]);
			for (const p of list) bounds.extend([p.lng, p.lat]);
			m.fitBounds(bounds, { padding: 64, maxZoom: targetSlug ? 7 : 6.5, duration });
		} else {
			m.fitBounds(new maplib.LngLatBounds([94, -12], [142, 7]), { padding: 24, duration });
		}
	});
</script>

{#if webgl}
	<div class="map-shell" role="region" aria-label="Peta interaktif persebaran satwa di Indonesia">
		<div class="map" bind:this={host}></div>
		{#if !loaded}
			<div class="map-badge" role="status">Memuat peta interaktif…</div>
		{:else if visible.length === 0}
			<div class="map-badge" role="status">Belum ada titik pengamatan untuk filter ini.</div>
		{/if}
	</div>
{:else}
	<div class="fallback-shell" role="region" aria-label="Peta persebaran satwa di Indonesia">
		{#if visible.length === 0}
			<p class="fallback-empty" role="status">Belum ada titik pengamatan untuk filter ini.</p>
		{/if}
		<DistMap map={fallbackMap} pulau={pulau ? [pulau] : []} hideCaption />
	</div>
{/if}

<style>
	.map-shell { position: relative; }
	.map {
		width: 100%;
		height: clamp(360px, 60dvh, 620px);
		border: var(--bw) solid var(--rule);
		border-radius: var(--r-m);
		overflow: hidden;
		background: var(--atlas-sea);
	}
	.fallback-shell {
		background: var(--card);
		border: var(--bw) solid var(--rule);
		border-radius: var(--r-m);
		padding: var(--s-3);
		display: grid;
		gap: var(--s-2);
	}
	.fallback-empty {
		margin: 0;
		font: 500 var(--t-xs)/1.35 var(--font-mono);
		color: var(--ink-2);
	}
	.map-badge {
		position: absolute;
		top: var(--s-3);
		left: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-s);
		background: var(--card);
		border: var(--bw) solid var(--rule);
		color: var(--ink-2);
		font-size: var(--t-xs);
		font-family: var(--font-mono);
		pointer-events: none;
	}
	@media (max-width: 639px) {
		.map {
			margin-inline: calc(-1 * var(--gutter));
			width: calc(100% + 2 * var(--gutter));
			border-radius: 0;
			border-inline: 0;
			height: clamp(320px, 52dvh, 460px);
		}
		.fallback-shell {
			margin-inline: calc(-1 * var(--gutter));
			border-radius: 0;
			border-inline: 0;
			padding: var(--s-3) var(--gutter);
		}
	}
	.map :global(.maplibregl-popup-content) {
		padding: 12px 44px 12px 14px;
		border-radius: var(--r-s);
		border: var(--bw) solid var(--rule);
		background: var(--card);
		color: var(--ink);
		font-family: var(--font-body);
		box-shadow: 0 1px 0 var(--rule);
		max-height: 280px;
		overflow-y: auto;
	}
	.map :global(.maplibregl-popup-close-button) {
		width: var(--tap);
		height: var(--tap);
		font-size: 22px;
		color: var(--ink-2);
		display: grid;
		place-items: center;
	}
	.map :global(.pop-list) { display: grid; gap: var(--s-3); }
	.map :global(.pop-item + .pop-item) {
		padding-top: var(--s-3);
		border-top: var(--bw) solid var(--rule);
	}
	.map :global(.pop-name) { display: block; font-weight: 700; font-size: var(--t-base); }
	.map :global(.pop-meta) {
		font: 500 var(--t-xs)/1.4 var(--font-mono);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--ink-3);
		margin-top: 2px;
	}
	.map :global(.pop-actions) { display: flex; flex-wrap: wrap; gap: var(--s-3); margin-top: var(--s-1); }
	.map :global(.pop-link),
	.map :global(.pop-filter) {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		font-size: var(--t-s);
		font-weight: 700;
	}
	.map :global(.pop-link) { color: var(--accent); }
	.map :global(.pop-filter) { color: var(--ink-2); }
	.map :global(.pop-more) {
		padding-top: var(--s-2);
		border-top: var(--bw) solid var(--rule);
		font: 500 var(--t-xs)/1.4 var(--font-mono);
		color: var(--ink-3);
	}
	.map :global(.maplibregl-ctrl-group button) { width: var(--tap); height: var(--tap); }
</style>
