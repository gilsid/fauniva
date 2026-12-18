<script lang="ts">
	import type { Recording } from '#lib/types.ts';
	import Spectrogram from './Spectrogram.svelte';
	import { fmtTime, licLabel } from '#lib/format.ts';

	let { recs, showCredit = true }: { recs: Recording[]; showCredit?: boolean } = $props();
	let idx = $state(0);
	let audio = $state<HTMLAudioElement>();
	let paused = $state(true);
	let time = $state(0);
	let dur = $state(0);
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
	const toggle = () => { if (audio) (audio.paused ? audio.play().catch(() => {}) : audio.pause()); };
	const seek = (e: Event) => { if (audio) { audio.currentTime = +(e.currentTarget as HTMLInputElement).value; time = audio.currentTime; } };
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
	};
</script>

{#if rec}
	<div class="player">
		<audio bind:this={audio} bind:paused bind:duration={dur} src={rec.src} preload="metadata"
			ontimeupdate={() => (time = audio?.currentTime ?? 0)} onended={() => (time = 0)}></audio>
		<div class="viz">
			<div class="yaxis" class:hide={status !== 'ok'} aria-hidden="true"><span>8 kHz</span><span>6</span><span>4</span><span>2</span><span>0</span></div>
			<div class="spec"><Spectrogram src={rec.src} sono={rec.sono} {progress} bind:status onseek={dur ? seekFraction : undefined} /></div>
		</div>
		<div class="xaxis" aria-hidden="true">{#each ticks as t}<span>{t}</span>{/each}</div>
		<div class="controls">
			<button class="play" onclick={toggle} aria-label={paused ? 'Putar' : 'Jeda'}>
				<svg width="22" height="22" viewBox="0 0 14 16" aria-hidden="true">
					{#if paused}<path d="M2 1l11 7-11 7z" />{:else}<rect x="2" y="1" width="3.5" height="14" /><rect x="8.5" y="1" width="3.5" height="14" />{/if}
				</svg>
			</button>
			<label class="sr-only" for="seek">Posisi rekaman</label>
			<input id="seek" type="range" min="0" max={dur || 0} step="0.1" value={time} oninput={seek} disabled={!dur} />
			<span class="time">{fmtTime(time)} / {fmtTime(dur)}</span>
		</div>
		{#if recs.length > 1}
			<div class="recs">{#each recs as r, i (r.id)}<button class:on={i === idx} onclick={() => choose(i)}>Rekaman {i + 1}</button>{/each}</div>
		{/if}
		{#if showCredit}
			<p class="credit">
				Rekaman: {rec.by ?? 'tidak diketahui'}{#if licLabel(rec.license)} · {licLabel(rec.license)}{/if}
				· {#if rec.pageUrl}<a href={rec.pageUrl} target="_blank" rel="noopener noreferrer">{rec.source}</a>{:else}{rec.source}{/if}{#if rec.place} · {rec.place}{/if}
			</p>
		{/if}
	</div>
{:else}
	<p class="none">Belum ada rekaman suara berlisensi terbuka untuk satwa ini.</p>
{/if}

<style>
	.player { display: flex; flex-direction: column; gap: 10px; }
	.viz { display: flex; gap: 10px; }
	.yaxis { width: 44px; height: 260px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-end; font-size: 12px; color: var(--panel-dim); }
	.yaxis.hide { visibility: hidden; }
	.spec { flex: 1; min-width: 0; }
	.xaxis { display: flex; justify-content: space-between; margin-left: 54px; font-size: 12px; color: var(--panel-dim); }
	.controls { display: flex; align-items: center; gap: 16px; margin-top: 6px; }
	.play { flex: none; width: 60px; height: 60px; border-radius: 50%; border: 0; background: var(--yellow); color: var(--ink); display: grid; place-items: center; cursor: pointer; transition: transform 0.12s ease; }
	.play:hover { transform: scale(1.05); }
	.play:active { transform: scale(0.97); }
	.play svg { fill: var(--ink); }
	input[type='range'] { flex: 1; accent-color: var(--yellow); min-width: 0; }
	.time { font-size: 14px; color: var(--panel-dim); font-variant-numeric: tabular-nums; }
	.recs { display: flex; flex-wrap: wrap; gap: 8px; }
	.recs button { min-height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid #6b6396; background: transparent; color: var(--panel-ink); cursor: pointer; transition: background 0.12s ease, color 0.12s ease; }
	.recs button:hover { border-color: var(--panel-ink); }
	.recs button.on { background: var(--panel-ink); color: var(--ink); }
	.credit { margin: 0; font-size: 13px; color: var(--panel-dim); }
	.credit a { color: var(--panel-ink); }
	.none { color: var(--panel-dim); margin: 0; }
</style>
