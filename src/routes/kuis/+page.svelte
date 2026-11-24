<script lang="ts">
	import { onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import Player from '#lib/components/Player.svelte';
	let { data } = $props();
	const TOTAL = 10;
	const COLORS = ['#0e7c7b', '#b5179e', '#c2410c', '#2b59c3'];
	let n = $state(1), score = $state(0), picked = $state<string | null>(null), done = $state(false), hint = $state(false), best = $state(0);
	const q = $derived(data.question);
	onMount(() => { try { best = Number(localStorage.getItem('fauniva-best') ?? 0); } catch { /* abaikan */ } });

	function pick(slug: string) { if (picked || !q) return; picked = slug; if (slug === q.answer) score++; }
	async function next() {
		if (n >= TOTAL) {
			done = true;
			if (score > best) { best = score; try { localStorage.setItem('fauniva-best', String(best)); } catch { /* abaikan */ } }
			return;
		}
		n++; picked = null; hint = false;
		await invalidateAll();
	}
	async function restart() { n = 1; score = 0; picked = null; done = false; hint = false; await invalidateAll(); }
</script>

<svelte:head><title>Kuis suara · Fauniva</title></svelte:head>

{#if done}
	<section class="done">
		<h1>Skor kamu {score} dari {TOTAL}</h1>
		<p>Skor terbaik di perangkat ini: {best}</p>
		<button class="primary" onclick={restart}>Main lagi</button>
	</section>
{:else if !q}
	<p>Belum ada rekaman yang bisa dipakai untuk kuis. <button class="primary" onclick={() => invalidateAll()}>Coba lagi</button></p>
{:else}
	<div class="top">
		<div class="bar" role="img" aria-label="Pertanyaan {n} dari {TOTAL}">{#each Array(TOTAL) as _, i}<i class:on={i < n}></i>{/each}</div>
		<b>{score} benar</b>
	</div>
	<div class="layout">
		<div class="left">
			<h1>Satwa apa yang bersuara?</h1>
			<div class="panel">
				{#key q.rec.id}<Player recs={[q.rec]} showCredit={!!picked} />{/key}
			</div>
			<div class="row">
				<button class="ghost" onclick={() => (hint = true)} disabled={hint || !!picked}>Beri petunjuk</button>
				{#if hint && !picked}<span>Hidup di: {q.hint}</span>{/if}
			</div>
		</div>
		<div class="right">
			<div class="tiles">
				{#each q.options as o, i (o.slug)}
					<button class="tile" style:background={COLORS[i % 4]} onclick={() => pick(o.slug)} disabled={!!picked}
						class:right={picked && o.slug === q.answer} class:wrong={picked === o.slug && o.slug !== q.answer} class:dim={picked && o.slug !== q.answer && picked !== o.slug}>
						{o.nama}
						{#if picked && o.slug === q.answer}<small>✓ Benar</small>{:else if picked === o.slug}<small>✗ Salah</small>{/if}
					</button>
				{/each}
			</div>
			<div aria-live="polite" class="result">
				{#if picked}
					<p>{picked === q.answer ? 'Benar!' : 'Belum tepat.'} Ini <b>{q.answerNama}</b> (<i>{q.answerLatin}</i>).</p>
					<button class="primary" onclick={next}>{n >= TOTAL ? 'Lihat skor' : 'Lanjut'}</button>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.top { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; }
	.bar { flex: 1; display: flex; gap: 6px; } .bar i { flex: 1; height: 8px; border-radius: 4px; background: #c5cbda; } .bar i.on { background: var(--ink); }
	h1 { margin: 0 0 16px; font-family: var(--font-display); font-size: clamp(34px, 5vw, 56px); line-height: 1.05; }
	.layout { display: flex; flex-wrap: wrap; gap: 36px; align-items: flex-start; }
	.left { flex: 1 1 380px; min-width: 0; } .right { flex: 1 1 320px; min-width: 0; }
	.panel { background: var(--ink); color: var(--panel-ink); border-radius: 20px; padding: 20px; }
	.row { display: flex; align-items: center; gap: 14px; margin-top: 16px; }
	.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
	.tile { min-height: 120px; border: 0; border-radius: 16px; color: #fff; font-family: var(--font-display); font-size: 22px; font-weight: 600; text-align: left; padding: 16px; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; }
	.tile small { font-family: var(--font-body); font-size: 15px; }
	.tile.dim { opacity: 0.45; } .tile.right { outline: 4px solid var(--ink); } .tile.wrong { outline: 4px dashed var(--ink); }
	.tile:disabled { cursor: default; }
	.result { margin-top: 18px; min-height: 80px; }
	.primary, .ghost { min-height: 48px; padding: 0 24px; border-radius: 999px; font-weight: 700; cursor: pointer; }
	.primary { background: var(--ink); color: var(--panel-ink); border: 2px solid var(--ink); }
	.ghost { background: transparent; color: var(--ink); border: 2px solid var(--ink); } .ghost:disabled { opacity: 0.5; cursor: default; }
	.done { max-width: 520px; }
</style>
