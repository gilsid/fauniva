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

	let {
		map,
		pulau = [],
		hideCaption = false
	}: {
		map: MapData;
		pulau?: readonly string[];
		hideCaption?: boolean;
	} = $props();

	const x = (lng: number) => (lng - MAP_MIN_LNG) * MAP_SCALE;
	const y = (lat: number) => (MAP_MAX_LAT - lat) * MAP_SCALE;
	const pctX = (lng: number) => (x(lng) / MAP_W) * 100;
	const pctY = (lat: number) => (y(lat) / MAP_H) * 100;

	const MAJOR_REGIONS = new Set(['Sumatra', 'Kalimantan', 'Sulawesi', 'Papua']);
	const visiblePoints = $derived(
		map.points.filter(([lat, lng]) => lng >= 94 && lng <= 142 && lat >= -12 && lat <= 7)
	);
	const hasActiveRegion = $derived(pulau.length > 0);

	function isActiveRegion(label: string): boolean {
		if (!pulau.length) return false;
		if (label === 'Nusa Tenggara') return pulau.includes('Bali dan Nusa Tenggara');
		return pulau.includes(label);
	}
</script>

<figure class="dist-map">
	<div class="frame" class:has-active={hasActiveRegion}>
		<svg viewBox="0 0 {MAP_W} {MAP_H}" role="img" aria-label="Peta titik pengamatan satwa di Indonesia">
			<rect width={MAP_W} height={MAP_H} class="sea" />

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

			<!-- Titik pengamatan GBIF -->
			{#each visiblePoints as [lat, lng]}
				<g class="pt">
					<circle cx={x(lng)} cy={y(lat)} r="9" class="halo" />
					<circle cx={x(lng)} cy={y(lat)} r="4.8" class="dot">
						<title>{lat.toFixed(2)}°, {lng.toFixed(2)}°BT</title>
					</circle>
				</g>
			{/each}
		</svg>

		<!-- Label wilayah dalam HTML asli (>= 12px CSS di semua ukuran layar, tidak mengecil bersama viewBox) -->
		<div class="labels" aria-hidden="true">
			{#each REGION_LABELS as r}
				<span
					class="region"
					class:active={isActiveRegion(r.label)}
					class:major={MAJOR_REGIONS.has(r.label)}
					style:left="{pctX(r.lng)}%"
					style:top="{pctY(r.lat)}%"
				>
					{r.label}
				</span>
			{/each}
		</div>

		<!-- Sumbu bujur HTML asli (>= 12px CSS di semua layar) -->
		<div class="axis" aria-hidden="true">
			{#each [100, 110, 120, 130, 140] as g}
				<span
					class="coord"
					class:minor={g === 110 || g === 130}
					class:edge-right={g === 140}
					style:left={g === 140 ? null : `${pctX(g)}%`}
				>{g}°BT</span>
			{/each}
		</div>
	</div>

	{#if !hideCaption}
		<figcaption>
			<span class="stat">
				{#if map.points.length}
					<i class="swatch" aria-hidden="true"></i>
					<span>{map.count.toLocaleString('id-ID')} titik pengamatan di Indonesia (GBIF)</span>
				{:else}
					<span>Belum ada titik pengamatan di GBIF</span>
				{/if}
			</span>
			{#if visiblePoints.length}
				<span class="sub">{visiblePoints.length} titik pengamatan ditampilkan</span>
			{/if}
		</figcaption>
	{/if}
</figure>

<style>
	.dist-map { margin: 0; container-type: inline-size; container-name: atlas; }
	.frame {
		position: relative;
		border-radius: var(--r-m);
		border: var(--bw) solid var(--rule);
		overflow: hidden;
		background: var(--atlas-sea);
	}
	svg {
		width: 100%;
		height: auto;
		display: block;
	}
	.sea { fill: var(--atlas-sea); }
	.grid-line { stroke: var(--atlas-grid); stroke-width: 0.85; }
	.eq { stroke: var(--atlas-eq); stroke-dasharray: 4 4; }
	.land-neighbor { fill: var(--atlas-nb); stroke: var(--atlas-nb-line); stroke-width: 0.65; }
	.land-id { fill: var(--atlas-land); stroke: var(--atlas-land-line); stroke-width: 1; stroke-linejoin: round; }
	.halo { fill: var(--stamp); fill-opacity: 0.18; pointer-events: none; }
	.dot { fill: var(--stamp); stroke: var(--card); stroke-width: 1.1; }

	.labels {
		position: absolute;
		inset: 0 0 26px;
		pointer-events: none;
	}
	.region {
		position: absolute;
		transform: translate(-50%, -50%);
		font: 500 var(--t-xs)/1 var(--font-mono);
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--ink-3);
		white-space: nowrap;
		text-shadow:
			0 0 3px var(--atlas-sea),
			0 0 6px var(--atlas-sea);
	}
	.region.active {
		color: var(--ink);
		font-weight: 700;
	}

	.axis {
		position: relative;
		height: 26px;
		border-top: var(--bw) solid var(--atlas-grid);
		background: var(--atlas-sea);
	}
	.coord {
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
		font: 500 var(--t-xs)/1 var(--font-mono);
		font-variant-numeric: tabular-nums;
		color: var(--ink-3);
		white-space: nowrap;
	}
	.coord.edge-right {
		right: 8px;
		transform: translateY(-50%);
	}

	/* Di layar sempit/HP: tampilkan label aktif (atau 4 pulau utama saat mode semua pulau) + 3 koordinat utama */
	@container atlas (max-width: 500px) {
		.frame.has-active .region:not(.active) { display: none; }
		.frame:not(.has-active) .region:not(.major) { display: none; }
		.coord.minor { display: none; }
	}

	figcaption {
		margin-top: var(--s-2);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-1) var(--s-4);
		font-size: var(--t-caption);
		color: var(--ink-2);
	}
	.stat { display: inline-flex; align-items: center; gap: var(--s-2); }
	.swatch {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background: var(--stamp);
		box-shadow: 0 0 0 3px var(--stamp-tint);
		flex: none;
	}
	.sub {
		font: 500 var(--t-xs) var(--font-mono);
		color: var(--ink-3);
		font-variant-numeric: tabular-nums;
	}
</style>
