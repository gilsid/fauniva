<script lang="ts">
	import { onMount } from 'svelte';
	import type { MapPoint, MapData } from '#lib/types.ts';
	import DistMap from './DistMap.svelte';

	let { points, pulau = '' }: { points: MapPoint[]; pulau?: string } = $props();

	let host = $state<HTMLDivElement>();
	let webgl = $state(true);
	let map = $state<import('maplibre-gl').Map | null>(null);
	let lib = $state<typeof import('maplibre-gl') | null>(null);
	let markers: import('maplibre-gl').Marker[] = [];

	const visible = $derived(pulau ? points.filter((p) => (p.pulau as string[]).includes(pulau)) : points);
	const fallbackMap = $derived<MapData>({
		points: visible.map((p): [number, number] => [p.lat, p.lng]),
		count: visible.length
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
				map = new module.Map({
					container: host,
					style: 'https://tiles.openfreemap.org/styles/liberty',
					center: [118, -2],
					zoom: 4,
					minZoom: 3,
					maxZoom: 12
				});
				map.addControl(new module.NavigationControl({ showCompass: false }), 'top-right');
				map.fitBounds(new module.LngLatBounds([94, -12], [142, 7]), { padding: 24, duration: 0 });
			} catch {
				webgl = false;
			}
		})();

		return () => {
			disposed = true;
			for (const marker of markers) marker.remove();
			markers = [];
			map?.remove();
			map = null;
		};
	});

	$effect(() => {
		const m = map, maplib = lib, list = visible;
		if (!m || !maplib) return;

		for (const marker of markers) marker.remove();
		markers = [];

		for (const p of list) {
			const el = document.createElement('button');
			el.type = 'button';
			el.className = 'dot';
			el.setAttribute('aria-label', `${p.nama}, ${p.tipe}, ${p.pulau.join(', ')}`);

			const content = document.createElement('div');
			const name = document.createElement('strong');
			name.textContent = p.nama;
			const meta = document.createElement('small');
			meta.textContent = `${p.tipe} · ${p.pulau.join(', ')}`;
			content.append(name, document.createElement('br'), meta);

			const popup = new maplib.Popup({ offset: 10 }).setDOMContent(content);
			markers.push(new maplib.Marker({ element: el }).setLngLat([p.lng, p.lat]).setPopup(popup).addTo(m));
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
	.map :global(.maplibregl-popup-content) { padding: 10px 14px; font-family: var(--font-body); color: var(--ink); }
	.map :global(.dot) { width: 13px; height: 13px; padding: 0; border: 2px solid #14102a; border-radius: 50%; background: var(--yellow); cursor: pointer; box-shadow: 0 1px 4px #0006; }
	.map :global(.dot:hover) { transform: scale(1.25); }
</style>
