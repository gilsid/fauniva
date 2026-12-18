<script lang="ts">
	import { hasCachedSpectrogram, spectrogramFromUrl } from '#lib/spectrogram.ts';
	let {
		src,
		sono = null,
		progress = 0,
		height,
		status = $bindable('loading'),
		onseek
	}: {
		src: string;
		sono?: string | null;
		progress?: number;
		height?: number;
		status?: 'loading' | 'ok' | 'fallback';
		onseek?: (fraction: number) => void;
	} = $props();
	let canvas = $state<HTMLCanvasElement>();
	let wrap = $state<HTMLDivElement>();

	const clamped = $derived(Math.max(0, Math.min(1, progress)));

	$effect(() => {
		const url = src, c = canvas, hasInstantSono = !!sono;
		if (!c) return;
		const ac = new AbortController();
		status = 'loading';

		const start = () => {
			if (ac.signal.aborted) return;
			spectrogramFromUrl(url, ac.signal)
				.then((img) => {
					if (ac.signal.aborted) return;
					c.width = img.w;
					c.height = img.h;
					c.getContext('2d')!.putImageData(
						new ImageData(img.rgba as unknown as Uint8ClampedArray<ArrayBuffer>, img.w, img.h),
						0,
						0
					);
					status = 'ok';
				})
				.catch(() => {
					if (!ac.signal.aborted) status = 'fallback';
				});
		};

		// Jika gambar sonogram instan sudah tampil dan belum ada di cache RAM, beri prioritas 180ms
		// untuk foto utama serta cegah unduhan MP3 sia-sia saat pengguna cepat berpindah satwa.
		let timer: ReturnType<typeof setTimeout> | null = null;
		if (hasInstantSono && !hasCachedSpectrogram(url)) {
			timer = setTimeout(start, 180);
		} else {
			start();
		}

		return () => {
			if (timer) clearTimeout(timer);
			ac.abort();
		};
	});

	// Pintasan pointer pada kanvas; kontrol keyboard & pembaca layar resmi berada di <input type="range"> milik Player.
	$effect(() => {
		const el = wrap, seekFn = onseek;
		if (!el || !seekFn) return;
		const onDown = (e: PointerEvent) => {
			const rect = el.getBoundingClientRect();
			if (rect.width <= 0) return;
			const fraction = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
			seekFn(fraction);
		};
		el.addEventListener('pointerdown', onDown);
		return () => el.removeEventListener('pointerdown', onDown);
	});
</script>

<div class="wrap" class:seekable={!!onseek} bind:this={wrap} style:height={height ? `${height}px` : null}>
	<canvas bind:this={canvas} class:off={status !== 'ok'} aria-hidden="true"></canvas>
	{#if status === 'ok'}
		<div class="grid" aria-hidden="true"></div>
	{:else if sono}
		<!-- Tampilkan sonogram Xeno-canto seketika (~100ms) sambil FFT Viridis dihitung di latar belakang -->
		<img src={sono} alt="Spektrogram rekaman suara dari Xeno-canto" decoding="async" />
	{:else}
		<div class="plain" class:shimmer={status === 'loading'}>
			{status === 'loading' ? 'Membuat spektrogram…' : 'Spektrogram tidak tersedia untuk rekaman ini'}
		</div>
	{/if}
	<div class="rail" style:transform="translate3d(calc({clamped * 100}% - {clamped * 2}px), 0, 0)" aria-hidden="true">
		<div class="head"></div>
	</div>
</div>

<style>
	.wrap {
		position: relative;
		height: var(--spec-h, 240px);
		border-radius: var(--r-s);
		overflow: hidden;
		background: var(--vir-0);
	}
	.wrap.seekable { cursor: pointer; }
	canvas, img { display: block; width: 100%; height: 100%; object-fit: fill; }
	.off { display: none; }
	.grid {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: repeating-linear-gradient(
			to bottom,
			transparent 0 calc(25% - 1px),
			rgb(255 255 255 / 0.1) calc(25% - 1px) 25%
		);
	}
	.plain {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: var(--s-4);
		text-align: center;
		color: var(--deck-dim);
		font-size: var(--t-s);
	}
	.plain.shimmer {
		background: linear-gradient(100deg, var(--vir-0) 30%, var(--deck-2) 50%, var(--vir-0) 70%);
		background-size: 200% 100%;
		animation: spec-shimmer 1.6s ease-in-out infinite;
	}
	@keyframes spec-shimmer {
		0% { background-position: 100% 0; }
		100% { background-position: -100% 0; }
	}
	.rail { position: absolute; inset: 0; pointer-events: none; will-change: transform; }
	.head { position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: var(--vir-4); }
</style>
