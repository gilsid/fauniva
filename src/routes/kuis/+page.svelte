<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto, refreshAll } from '$app/navigation';
	import Player from '#lib/components/Player.svelte';

	let { data } = $props();
	const TOTAL = 10;
	const KEYS = ['A', 'B', 'C', 'D'];

	let n = $state(1);
	let score = $state(0);
	let answeredRecId = $state<string | null>(null);
	let pickedSlug = $state<string | null>(null);
	let hintRecId = $state<string | null>(null);
	let done = $state(false);
	let best = $state(0);
	let loading = $state(false);
	let loadError = $state(false);
	let seen = $state<string[]>([]);
	let nextBtn = $state<HTMLButtonElement>();

	const q = $derived(data.question);
	// Ikatan pada rec.id mencegah kebocoran/spoiler maupun kedipan petunjuk sesaat ketika soal baru tiba.
	const picked = $derived(q && answeredRecId === q.rec.id ? pickedSlug : null);
	const hint = $derived(!!q && hintRecId === q.rec.id);

	onMount(() => {
		try {
			best = Number(localStorage.getItem('fauniva-best') ?? 0);
		} catch {
			/* abaikan */
		}
	});

	async function pick(slug: string) {
		if (picked || loading || !q) return;
		answeredRecId = q.rec.id;
		pickedSlug = slug;
		if (!seen.includes(q.answer)) seen = [...seen, q.answer];
		if (slug === q.answer) score++;
		await tick();
		nextBtn?.focus({ preventScroll: true });
	}

	async function next() {
		if (loading || !picked) return;
		if (n >= TOTAL) {
			done = true;
			if (score > best) {
				best = score;
				try {
					localStorage.setItem('fauniva-best', String(best));
				} catch {
					/* abaikan */
				}
			}
			await tick();
			document.getElementById('quiz-done-h')?.focus({ preventScroll: true });
			return;
		}

		loading = true;
		loadError = false;
		try {
			const qs = seen.length ? `?seen=${encodeURIComponent(seen.join(','))}` : '';
			await goto(`/kuis${qs}`, { replace: true, reset: false, refreshAll: true });
			n++;
			answeredRecId = null;
			pickedSlug = null;
			hintRecId = null;
			await tick();
			if (window.matchMedia('(max-width: 899px)').matches) {
				window.scrollTo({ top: 0 });
			}
			document.getElementById('quiz-h')?.focus({ preventScroll: true });
		} catch {
			loadError = true;
		} finally {
			loading = false;
		}
	}

	async function restart() {
		if (loading) return;
		loading = true;
		loadError = false;
		try {
			await goto('/kuis', { replace: true, reset: false, refreshAll: true });
			n = 1;
			score = 0;
			answeredRecId = null;
			pickedSlug = null;
			hintRecId = null;
			done = false;
			seen = [];
			await tick();
			window.scrollTo({ top: 0 });
			document.getElementById('quiz-h')?.focus({ preventScroll: true });
		} catch {
			loadError = true;
		} finally {
			loading = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (done || loading || !q || e.altKey || e.ctrlKey || e.metaKey) return;
		const el = e.target as HTMLElement | null;
		const tag = el?.tagName ?? '';
		if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) return;

		const key = e.key.toLowerCase();
		const idxMap: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
		if (!picked && key in idxMap) {
			const opt = q.options[idxMap[key]];
			if (opt) {
				e.preventDefault();
				void pick(opt.slug);
			}
			return;
		}

		// Jangan bajak tombol Enter bila fokus berada di link atau tombol lain.
		if (picked && key === 'enter') {
			const isInteractive = tag === 'A' || tag === 'BUTTON';
			if (!isInteractive) {
				e.preventDefault();
				void next();
			}
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />
<svelte:head><title>Kuis rekaman suara · Fauniva</title></svelte:head>

{#if done}
	<section class="done">
		<p class="kicker">Kuis selesai</p>
		<p class="big" aria-hidden="true"><span>{score}</span>/{TOTAL}</p>
		<h1 id="quiz-done-h" tabindex="-1">Kamu menjawab benar {score} dari {TOTAL} satwa</h1>
		<p class="best">Skor terbaik di perangkat ini: <b>{best}</b></p>
		{#if loadError}
			<p class="err" role="alert">Gagal menyiapkan sesi kuis baru. Coba tekan Main lagi.</p>
		{/if}
		<button type="button" class="btn btn-primary" onclick={restart} disabled={loading}>
			{loading ? 'Menyiapkan kuis…' : 'Main lagi'}
		</button>
	</section>
{:else if !q}
	<section class="empty">
		<h1>Kuis rekaman suara</h1>
		<p>Belum ada rekaman suara yang bisa dipakai untuk kuis.</p>
		<button type="button" class="btn btn-primary" onclick={() => refreshAll()}>Coba lagi</button>
	</section>
{:else}
	<div class="quiz-head">
		<span class="kicker">Soal {n}/{TOTAL}</span>
		<ol class="bar" aria-hidden="true">
			{#each Array(TOTAL) as _, i}
				<li class:done={i < n - 1} class:now={i === n - 1}></li>
			{/each}
		</ol>
		<span class="kicker">{score} benar</span>
	</div>

	<div class="layout">
		<div class="left">
			<h1 id="quiz-h" tabindex="-1">Tebak satwa dari rekaman suara ini</h1>
			<div class="deck-wrap" class:busy={loading} inert={loading}>
				{#key q.rec.id}<Player recs={[q.rec]} showCredit={!!picked} />{/key}
			</div>
			<div class="hint-row">
				<button type="button" class="btn btn-ghost" onclick={() => (hintRecId = q.rec.id)} disabled={hint || !!picked || loading}>
					Beri petunjuk
				</button>
				<span class="hint-txt" aria-live="polite">
					{#if hint}Hidup di: <b>{q.hint}</b>{/if}
				</span>
			</div>
		</div>

		<div class="right">
			<div class="tiles">
				{#each q.options as o, i (o.slug)}
					<button
						type="button"
						class="opt"
						aria-keyshortcuts="{KEYS[i]} {i + 1}"
						onclick={() => pick(o.slug)}
						disabled={!!picked || loading}
						class:right={picked && o.slug === q.answer}
						class:wrong={picked === o.slug && o.slug !== q.answer}
						class:dim={picked && o.slug !== q.answer && picked !== o.slug}
					>
						<span class="key" aria-hidden="true">{KEYS[i]}</span>
						<span class="name">{o.nama}</span>
						{#if picked && o.slug === q.answer}
							<span class="verdict right-txt">
								<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
									<path d="M3 8.5l3.2 3.2L13 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
								</svg>
								Benar
							</span>
						{:else if picked === o.slug}
							<span class="verdict wrong-txt">
								<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
									<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
								</svg>
								Salah
							</span>
						{/if}
					</button>
				{/each}
			</div>

			<p class="kbd-hint kicker">Pintasan: A–D / 1–4 pilih jawaban · Enter lanjut</p>

			<div aria-live="polite" class="result" class:shown={!!picked}>
				{#if picked}
					<p>
						{picked === q.answer ? 'Benar!' : 'Belum tepat.'} Ini <b>{q.answerNama}</b>
						(<span class="sci" lang="la">{q.answerLatin}</span>).
					</p>
					{#if loadError}
						<p class="err" role="alert">Soal berikutnya gagal dimuat. Coba tekan lanjut lagi.</p>
					{/if}
					<button type="button" class="btn btn-primary next-btn" bind:this={nextBtn} onclick={next} disabled={loading}>
						{loading ? 'Memuat soal…' : n >= TOTAL ? 'Lihat hasil' : 'Lanjut'}
					</button>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.quiz-head {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		margin-bottom: var(--s-5);
	}
	.bar {
		flex: 1;
		display: flex;
		gap: var(--s-1);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.bar li { flex: 1; height: 6px; border-radius: 1px; background: var(--rule); }
	.bar li.done { background: var(--ink); }
	.bar li.now { background: var(--accent); }

	h1 {
		margin: 0 0 var(--s-4);
		font: 600 var(--t-xl)/1.08 var(--font-display);
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	h1:focus:not(:focus-visible) { outline: none; }
	.layout { display: grid; gap: var(--s-5); }
	.left, .right { min-width: 0; }
	.right { container-type: inline-size; container-name: quiz-opts; }
	.deck-wrap.busy { opacity: 0.65; }
	.hint-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-3); margin-top: var(--s-4); }
	.hint-txt { color: var(--ink-2); font-size: var(--t-s); }
	.hint-txt b { color: var(--ink); }

	/* Container query: 2x2 hanya aktif bila ruang opsi benar-benar >= 440px (aman di 360px, 540px, dan split 900-1080px) */
	.tiles {
		display: grid;
		gap: var(--s-2);
		grid-template-columns: 1fr;
	}
	@container quiz-opts (min-width: 440px) {
		.tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	.opt {
		display: grid;
		grid-template-columns: auto 1fr;
		grid-template-rows: auto auto;
		gap: 4px var(--s-3);
		align-items: start;
		text-align: left;
		min-height: 72px;
		padding: var(--s-3) var(--s-4);
		background: var(--card);
		color: var(--ink);
		border: var(--bw) solid var(--rule-strong);
		border-radius: var(--r-m);
		cursor: pointer;
		font-size: var(--t-m);
		font-weight: 700;
		line-height: 1.25;
		transition: border-color 0.12s, background-color 0.12s;
	}
	.opt:hover:not(:disabled) { border-color: var(--ink); background: var(--paper-2); }
	.key {
		font: 700 var(--t-xs)/1.7 var(--font-mono);
		color: var(--ink-3);
		grid-row: span 2;
	}
	.name { min-width: 0; }
	.verdict {
		grid-column: 2;
		display: inline-flex;
		gap: 6px;
		align-items: center;
		font: 700 var(--t-s)/1.2 var(--font-body);
		margin-top: 2px;
	}
	.right-txt { color: var(--accent); }
	.wrong-txt { color: var(--stamp); }
	.opt.right { background: var(--accent-tint); border: var(--bw-strong) solid var(--accent); }
	.opt.wrong { background: var(--stamp-tint); border: var(--bw-strong) solid var(--stamp); }
	.opt.dim { color: var(--ink-3); border-color: var(--rule); }
	.opt:disabled { cursor: default; }

	.kbd-hint { display: none; margin: var(--s-3) 0 0; }
	@media (hover: hover) and (pointer: fine) {
		.kbd-hint { display: block; }
	}

	.result { margin-top: var(--s-4); }
	.result p { margin: 0 0 var(--s-3); font-size: var(--t-base); }
	.err { color: var(--stamp); font-size: var(--t-s); font-weight: 700; }

	.done, .empty {
		max-width: 560px;
		padding: var(--s-5) 0;
		display: grid;
		gap: var(--s-3);
		justify-items: start;
	}
	.done p, .empty p { margin: 0; }
	.big {
		font: 600 clamp(64px, 20vw, 128px)/0.95 var(--font-display);
		letter-spacing: -0.02em;
		color: var(--ink-3);
	}
	.big span { color: var(--ink); }
	.best { color: var(--ink-2); }
	.best b { color: var(--ink); font-family: var(--font-mono); font-weight: 700; }
	.done .btn { margin-top: var(--s-2); }

	@media (min-width: 900px) {
		.layout { grid-template-columns: 7fr 5fr; align-items: start; gap: var(--s-6); }
		.opt { min-height: 96px; }
	}

	@media (max-width: 639px) {
		.result.shown {
			position: sticky;
			bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom) + var(--s-2));
			z-index: 10;
			margin-top: var(--s-4);
			background: var(--card);
			border: var(--bw-strong) solid var(--ink);
			border-radius: var(--r-m);
			padding: var(--s-3);
			box-shadow: 0 -2px 0 var(--paper);
		}
		.result.shown .next-btn { width: 100%; }
	}
</style>
