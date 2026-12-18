<script lang="ts">
	import { onMount } from 'svelte';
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

	onMount(() => {
		let disposed = false;

		(async () => {
			// MapLibre butuh DOM dan WebGL2. Jangan jalankan di SSR.
			if (!('WebGL2RenderingContext' in window)) {
				webgl = false;
				return;
			}
			try {
				const module = await import('maplibre-gl');
				const worker = await import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url');
				await import('maplibre-gl/dist/maplibre-gl.css');
				if (disposed || !host) return;

				module.setWorkerUrl(worker.default);
				lib = module;
				const m = new module.Map({
					container: host,
					style: 'https://tiles.openfreemap.org/styles/liberty',
					center: [118, -2],
					zoom: 4,
					minZoom: 3,
					maxZoom: 12
				});
				m.addControl(new module.NavigationControl({ showCompass: false }), 'top-right');
				m.fitBounds(new module.LngLatBounds([94, -12], [142, 7]), { padding: 24, duration: 0 });

				m.on('load', () => {
					if (disposed) return;
					m.addSource('satwa-points', {
						type: 'geojson',
						data: geojson
					});
					m.addLayer({
						id: 'satwa-halo',
						type: 'circle',
						source: 'satwa-points',
						paint: {
							'circle-radius': 10,
							'circle-color': '#fde725',
							'circle-opacity': 0.25
						}
					});
					m.addLayer({
						id: 'satwa-dots',
						type: 'circle',
						source: 'satwa-points',
						paint: {
							'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 4.5, 8, 7],
							'circle-color': '#fde725',
							'circle-stroke-color': '#14102a',
							'circle-stroke-width': 1.8
						}
					});

					m.on('mouseenter', 'satwa-dots', () => {
						m.getCanvas().style.cursor = 'pointer';
					});
					m.on('mouseleave', 'satwa-dots', () => {
						m.getCanvas().style.cursor = '';
					});
					m.on('click', 'satwa-dots', (e) => {
						const feat = e.features?.[0];
						if (!feat || feat.geometry.type !== 'Point') return;
						const [lng, lat] = feat.geometry.coordinates as [number, number];
						const props = feat.properties as { slug?: string; nama?: string; tipe?: string; pulau?: string };

						const content = document.createElement('div');
						const name = document.createElement('strong');
						name.textContent = props.nama ?? '';
						const meta = document.createElement('small');
						meta.textContent = `${props.tipe ?? ''} · ${props.pulau ?? ''}`;
						content.append(name, document.createElement('br'), meta);

						if (props.slug) {
							const linkWrap = document.createElement('div');
							linkWrap.style.marginTop = '6px';
							const link = document.createElement('a');
							link.href = `/?s=${encodeURIComponent(props.slug)}`;
							link.textContent = 'Lihat detail satwa →';
							link.style.color = '#21908c';
							link.style.fontWeight = '600';
							linkWrap.append(link);
							content.append(linkWrap);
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
			activePopup?.remove();
			activePopup = null;
			map?.remove();
			map = null;
		};
	});

	$effect(() => {
		const m = map, maplib = lib, data = geojson, list = visible, targetSlug = slug;
		if (!m || !maplib || !loaded) return;

		const src = m.getSource('satwa-points') as import('maplibre-gl').GeoJSONSource | undefined;
		src?.setData(data);

		if (targetSlug && list.length > 0) {
			const bounds = new maplib.LngLatBounds([list[0].lng, list[0].lat], [list[0].lng, list[0].lat]);
			for (const p of list) bounds.extend([p.lng, p.lat]);
			m.fitBounds(bounds, { padding: 72, maxZoom: 7, duration: 400 });
		}
	});
</script>

{#if webgl}
	<div class="map" bind:this={host} aria-label="Peta persebaran satwa di Indonesia"></div>
{:else}
	<DistMap map={fallbackMap} />
{/if}

<style>
	.map { width: 100%; height: min(68vh, 620px); min-height: 380px; border-radius: 16px; overflow: hidden; background: #1d1740; }
	.map :global(.maplibregl-popup-content) { padding: 10px 14px; font-family: var(--font-body); color: var(--ink); border-radius: 10px; }
</style>
