<script lang="ts">
	import type { MapData } from '#lib/types.ts';
	import {
		MAP_W,
		MAP_H,
		MAP_MIN_LNG,
		MAP_MAX_LAT,
		MAP_SCALE,
		INDONESIA_PATH,
		NEIGHBORS_PATH,
		REGION_LABELS
	} from '#lib/data/indonesia-map.ts';

	let { map, pulau = [] }: { map: MapData; pulau?: readonly string[] } = $props();

	const x = (lng: number) => (lng - MAP_MIN_LNG) * MAP_SCALE;
	const y = (lat: number) => (MAP_MAX_LAT - lat) * MAP_SCALE;

	const visiblePoints = $derived(
		map.points.filter(([lat, lng]) => lng >= 94 && lng <= 142 && lat >= -12 && lat <= 7)
	);

	function isActiveRegion(label: string): boolean {
		if (!pulau.length) return false;
		if (label === 'Nusa Tenggara') return pulau.includes('Bali dan Nusa Tenggara');
		return pulau.includes(label);
	}
</script>

<figure class="dist-map">
	<svg viewBox="0 0 {MAP_W} {MAP_H}" role="img" aria-label="Peta titik pengamatan satwa di Indonesia">
		<defs>
			<radialGradient id="ocean-glow" cx="50%" cy="45%" r="65%">
				<stop offset="0%" stop-color="#1d1742" />
				<stop offset="100%" stop-color="#110d26" />
			</radialGradient>
		</defs>

		<rect width={MAP_W} height={MAP_H} fill="url(#ocean-glow)" />

		<!-- Garis bujur dan lintang -->
		{#each [100, 110, 120, 130, 140] as g}
			<line x1={x(g)} x2={x(g)} y1="0" y2={MAP_H} class="grid-line" />
		{/each}
		{#each [5, 0, -5, -10] as g}
			<line x1="0" x2={MAP_W} y1={y(g)} y2={y(g)} class={g === 0 ? 'grid-line eq' : 'grid-line'} />
		{/each}

		<!-- Kontur daratan negara sekitar & kepulauan Indonesia -->
		<path d={NEIGHBORS_PATH} class="land-neighbor" />
		<path d={INDONESIA_PATH} class="land-id" />

		<!-- Label wilayah utama -->
		{#each REGION_LABELS as r}
			<text
				x={x(r.lng)}
				y={y(r.lat)}
				text-anchor="middle"
				class="region"
				class:active={isActiveRegion(r.label)}
			>
				{r.label}
			</text>
		{/each}

		<!-- Label koordinat dengan posisi aman agar tidak terpotong -->
		<text x="8" y={y(0) - 5} class="coord eq-label">0° Khatulistiwa</text>
		{#each [100, 110, 120, 130, 140] as g}
			<text x={x(g)} y={MAP_H - 7} text-anchor="middle" class="coord">{g}°BT</text>
		{/each}

		<!-- Titik pengamatan GBIF -->
		{#each visiblePoints as [lat, lng]}
			<g class="pt">
				<circle cx={x(lng)} cy={y(lat)} r="7" class="halo" />
				<circle cx={x(lng)} cy={y(lat)} r="3.1" class="dot">
					<title>{lat.toFixed(2)}°, {lng.toFixed(2)}°BT</title>
				</circle>
			</g>
		{/each}
	</svg>

	<figcaption>
		<span class="stat">
			{#if map.points.length}
				<i class="swatch" aria-hidden="true"></i>
				<span>{map.count.toLocaleString('id-ID')} catatan pengamatan di Indonesia (GBIF)</span>
			{:else}
				<span>Belum ada titik pengamatan di GBIF</span>
			{/if}
		</span>
		{#if visiblePoints.length}
			<span class="sub">{visiblePoints.length} lokasi sampel ditampilkan</span>
		{/if}
	</figcaption>
</figure>

<style>
	.dist-map { margin: 0; }
	svg {
		width: 100%;
		height: auto;
		display: block;
		border-radius: 10px;
		border: 1px solid #322a5c;
		background: #120e28;
	}
	.grid-line { stroke: #292252; stroke-width: 0.9; }
	.eq { stroke: #4b4280; stroke-dasharray: 4 4; }
	.land-neighbor { fill: #1c173a; stroke: #2b2452; stroke-width: 0.7; }
	.land-id { fill: #2f2760; stroke: #6357a3; stroke-width: 0.95; stroke-linejoin: round; }
	.region {
		fill: #8d84bf;
		fill-opacity: 0.65;
		font-size: 9.5px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		pointer-events: none;
		paint-order: stroke;
		stroke: #120e28;
		stroke-width: 2.5px;
		stroke-linejoin: round;
	}
	.region.active { fill: #f3f1fa; fill-opacity: 0.95; }
	.coord {
		fill: #988fc4;
		font-size: 9.5px;
		font-variant-numeric: tabular-nums;
		paint-order: stroke;
		stroke: #120e28;
		stroke-width: 2.5px;
	}
	.eq-label { fill: #7f75b5; font-size: 8.5px; }
	.halo { fill: var(--yellow); fill-opacity: 0.22; pointer-events: none; }
	.dot { fill: var(--yellow); fill-opacity: 0.94; stroke: #14102a; stroke-width: 0.9; }
	figcaption {
		margin-top: 10px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 16px;
		font-size: 13px;
		color: var(--panel-dim);
	}
	.stat { display: inline-flex; align-items: center; gap: 8px; }
	.swatch {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--yellow);
		box-shadow: 0 0 0 3px rgb(253 231 37 / 0.22);
		flex: none;
	}
	.sub { font-size: 12px; opacity: 0.85; }
</style>
