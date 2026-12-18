<script lang="ts">
	import type { Recording } from '#lib/types.ts';
	import Spectrogram from './Spectrogram.svelte';
	import { fmtTime, licLabel } from '#lib/format.ts';

	let { recs, showCredit = true }: { recs: Recording[]; showCredit?: boolean } = $props();
	const seekId = $props.id();
	let idx = $state(0);
	let audio = $state<HTMLAudioElement>();
	let paused = $state(true);
	let time = $state(0);
	let dur = $state(0);
	let playError = $state(false);
	let status = $state<'loading' | 'ok' | 'fallback'>('loading');
	const rec = $derived(recs[idx]);
	const progress = $derived(dur > 0 ? Math.min(1, time / dur) : 0);
	const ticks = $derived([0, 0.25, 0.5, 0.75, 1].map((f) => fmtTime(dur * f)));

	$effect(() => {
		if (paused) return;
		let id = requestAnimationFrame(function tick() {
			if (audio) time = audio.currentTime;
			id = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(id);
	});

	async function toggle() {
		if (!audio) return;
		if (audio.paused) {
			playError = false;
			try {
				await audio.play();
			} catch {
				playError = true;
			}
		} else {
			audio.pause();
		}
	}

	const seek = (e: Event) => {
		if (audio) {
			audio.currentTime = +(e.currentTarget as HTMLInputElement).value;
			time = audio.currentTime;
		}
	};

	const seekFraction = (fraction: number) => {
		if (!audio || !dur) return;
		audio.currentTime = fraction * dur;
		time = audio.currentTime;
	};

	const choose = (i: number) => {
		if (audio && !audio.paused) audio.pause();
		idx = i;
		time = 0;
		dur = 0;
		playError = false;
	};
</script>

{#if rec}
	<section class="player" aria-label="Rekaman suara">
		<p class="deck-label">Rekaman suara · spektrogram 0–8 kHz</p>
		<audio
			bind:this={audio}
			bind:paused
			bind:duration={dur}
			src={rec.src}
			preload="metadata"
			ontimeupdate={() => (time = audio?.currentTime ?? 0)}
			onended={() => (time = 0)}
			onerror={() => (playError = true)}
		></audio>
		<div class="viz">
			<div class="yaxis" class:hide={status !== 'ok'} aria-hidden="true">
				<span>8k</span><span>6k</span><span>4k</span><span>2k</span><span>0</span>
			</div>
			<div class="spec"><Spectrogram src={rec.src} sono={rec.sono} {progress} bind:status onseek={dur ? seekFraction : undefined} /></div>
		</div>
		<div class="xaxis" aria-hidden="true">{#each ticks as t}<span>{t}</span>{/each}</div>
		<div class="controls">
			<button type="button" class="play" onclick={toggle} aria-label={paused ? 'Putar rekaman suara' : 'Jeda rekaman suara'}>
				<svg width="20" height="20" viewBox="0 0 14 16" aria-hidden="true">
					{#if paused}<path d="M2 1l11 7-11 7z" />{:else}<rect x="2" y="1" width="3.5" height="14" /><rect x="8.5" y="1" width="3.5" height="14" />{/if}
				</svg>
			</button>
			<label class="sr-only" for={seekId}>Posisi rekaman suara</label>
			<input
				id={seekId}
				type="range"
				min="0"
				max={dur || 0}
				step="0.1"
				value={time}
				aria-valuetext="{fmtTime(time)} dari {fmtTime(dur)}"
				oninput={seek}
				disabled={!dur}
			/>
			<span class="time">{fmtTime(time)} / {fmtTime(dur)}</span>
		</div>
		{#if playError}
			<p class="play-err" role="status">Rekaman suara gagal diputar. Coba tekan putar lagi atau pilih rekaman lain.</p>
		{/if}
		{#if recs.length > 1}
			<div class="recs" role="group" aria-label="Pilih rekaman suara">
				{#each recs as r, i (r.id)}
					<button type="button" aria-pressed={i === idx} onclick={() => choose(i)}>Rekaman {i + 1}</button>
				{/each}
			</div>
		{/if}
		{#if showCredit}
			<p class="credit">
				Rekaman suara: {rec.by ?? 'tidak diketahui'}{#if licLabel(rec.license)} · {licLabel(rec.license)}{/if}
				· {#if rec.pageUrl}<a href={rec.pageUrl} target="_blank" rel="noopener noreferrer">{rec.source}</a>{:else}{rec.source}{/if}{#if rec.place} · {rec.place}{/if}
			</p>
		{/if}
	</section>
{:else}
	<p class="none">Belum ada rekaman suara berlisensi terbuka untuk satwa ini.</p>
{/if}

<style>
	.player {
		--yaxis-w: 34px;
		--spec-h: clamp(132px, 34vw, 240px);
		color-scheme: dark;
		background: var(--deck);
		color: var(--deck-ink);
		border-radius: var(--r-m);
		padding: clamp(12px, 2.4vw, 24px);
		display: grid;
		gap: var(--s-2);
	}
	.player :global(:focus-visible) { outline-color: var(--vir-4); }
	.deck-label {
		margin: 0 0 var(--s-1);
		font: 500 var(--t-xs)/1.3 var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--deck-dim);
	}
	.viz { display: grid; grid-template-columns: var(--yaxis-w) minmax(0, 1fr); gap: var(--s-2); }
	.yaxis {
		height: var(--spec-h);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: flex-end;
		font: 500 var(--t-xs)/1 var(--font-mono);
		color: var(--deck-dim);
		font-variant-numeric: tabular-nums;
	}
	.yaxis.hide { visibility: hidden; }
	.spec { min-width: 0; }
	.xaxis {
		display: flex;
		justify-content: space-between;
		margin-left: calc(var(--yaxis-w) + var(--s-2));
		font: 500 var(--t-xs)/1 var(--font-mono);
		color: var(--deck-dim);
		font-variant-numeric: tabular-nums;
	}
	.controls { display: flex; align-items: center; gap: var(--s-3); margin-top: var(--s-2); }
	.play {
		flex: none;
		width: 56px;
		height: 56px;
		border-radius: 50%;
		border: 0;
		background: var(--vir-4);
		display: grid;
		place-items: center;
		cursor: pointer;
		transition: transform 0.1s ease;
	}
	.play:active { transform: scale(0.96); }
	.play svg { fill: var(--deck); }
	input[type='range'] {
		flex: 1;
		min-width: 0;
		height: var(--tap);
		appearance: none;
		background: transparent;
		cursor: pointer;
	}
	input[type='range']::-webkit-slider-runnable-track {
		height: 6px;
		border-radius: 3px;
		background: var(--deck-rule);
	}
	input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 18px;
		height: 18px;
		margin-top: -6px;
		border-radius: 50%;
		background: var(--vir-4);
		border: 2px solid var(--deck);
	}
	input[type='range']::-moz-range-track {
		height: 6px;
		border-radius: 3px;
		background: var(--deck-rule);
	}
	input[type='range']::-moz-range-thumb {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--vir-4);
		border: 2px solid var(--deck);
	}
	input[type='range']:disabled { opacity: 0.45; cursor: default; }
	.time {
		font: 500 var(--t-s)/1 var(--font-mono);
		color: var(--deck-dim);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.play-err { margin: 0; font-size: var(--t-caption); color: var(--vir-4); }
	.recs { display: flex; flex-wrap: wrap; gap: var(--s-2); margin-top: var(--s-1); }
	.recs button {
		min-height: var(--tap);
		padding: 0 14px;
		border-radius: var(--r-s);
		border: var(--bw) solid var(--deck-rule);
		background: transparent;
		color: var(--deck-ink);
		font-size: var(--t-s);
		cursor: pointer;
		transition: background-color 0.12s, color 0.12s, border-color 0.12s;
	}
	.recs button:hover { border-color: var(--deck-ink); }
	.recs button[aria-pressed='true'] {
		background: var(--deck-ink);
		color: var(--deck);
		border-color: var(--deck-ink);
		font-weight: 700;
	}
	.credit { margin: var(--s-1) 0 0; font-size: var(--t-caption); color: var(--deck-dim); }
	.credit a { color: var(--deck-ink); }
	.none {
		margin: 0;
		padding: var(--s-4);
		border: var(--bw) dashed var(--rule-strong);
		border-radius: var(--r-m);
		color: var(--ink-2);
		background: var(--paper);
		font-size: var(--t-s);
	}
	@media (min-width: 640px) {
		.player { --yaxis-w: 44px; }
	}
</style>
