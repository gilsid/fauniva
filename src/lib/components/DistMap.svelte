<script lang="ts">
	import type { MapData } from '#lib/types.ts';
	let { map }: { map: MapData } = $props();
	const W = 640, K = W / 48, H = Math.round(19 * K); // bujur 94–142, lintang 7 s/d -12
	const x = (lng: number) => (lng - 94) * K;
	const y = (lat: number) => (7 - lat) * K;
</script>

<figure>
	<svg viewBox="0 0 {W} {H}" role="img" aria-label="Peta titik pengamatan satwa di Indonesia">
		{#each [100, 110, 120, 130, 140] as g}<line x1={x(g)} x2={x(g)} y1="0" y2={H} class="g" /><text x={x(g) + 4} y={H - 6}>{g}°BT</text>{/each}
		{#each [5, 0, -5, -10] as g}<line x1="0" x2={W} y1={y(g)} y2={y(g)} class={g === 0 ? 'g eq' : 'g'} />{/each}
		{#each map.points as [lat, lng]}<circle cx={x(lng)} cy={y(lat)} r="3.4" />{/each}
	</svg>
	<figcaption>{map.points.length ? `${map.count} catatan pengamatan di Indonesia (GBIF)` : 'Belum ada titik pengamatan di GBIF'}</figcaption>
</figure>

<style>
	figure { margin: 0; }
	svg { width: 100%; height: auto; display: block; background: #1d1740; border-radius: 10px; }
	.g { stroke: #3a3366; stroke-width: 1; }
	.eq { stroke: #5a508f; }
	text { fill: var(--panel-dim); font-size: 11px; }
	circle { fill: var(--yellow); fill-opacity: 0.8; }
	figcaption { margin-top: 6px; font-size: 13px; color: var(--panel-dim); }
</style>
