<script lang="ts">
	import { spectrogramFromUrl } from '#lib/spectrogram.ts';
	let {
		src,
		sono = null,
		progress = 0,
		height = 260,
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

	$effect(() => {
		const url = src, c = canvas;
		if (!c) return;
		const ac = new AbortController();
		status = 'loading';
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
		return () => ac.abort();
	});

	function handleSeek(e: MouseEvent) {
		if (!onseek || !wrap) return;
		const rect = wrap.getBoundingClientRect();
		if (rect.width <= 0) return;
		const fraction = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
		onseek(fraction);
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	class="wrap"
	class:seekable={!!onseek}
	bind:this={wrap}
	style:height="{height}px"
	onclick={handleSeek}
	title={onseek ? 'Klik spektrogram untuk lompat ke waktu tertentu' : undefined}
>
	<canvas bind:this={canvas} class:off={status !== 'ok'}></canvas>
	{#if status === 'fallback' && sono}
		<img src={sono} alt="Spektrogram rekaman suara dari Xeno-canto" />
	{:else if status !== 'ok'}
		<div class="plain" class:shimmer={status === 'loading'}>
			{status === 'loading' ? 'Membuat spektrogram…' : 'Spektrogram tidak tersedia untuk rekaman ini'}
		</div>
	{/if}
	<div class="rail" style:transform="translate3d({progress * 100}%, 0, 0)">
		<div class="head"></div>
	</div>
</div>

<style>
	.wrap { position: relative; border-radius: 10px; overflow: hidden; background: #2d0740; }
	.wrap.seekable { cursor: pointer; }
	canvas, img { display: block; width: 100%; height: 100%; object-fit: fill; }
	.off { display: none; }
	.plain { position: absolute; inset: 0; display: grid; place-items: center; color: var(--panel-dim); font-size: 14px; }
	.plain.shimmer {
		background: linear-gradient(100deg, #2d0740 30%, #3e1157 50%, #2d0740 70%);
		background-size: 200% 100%;
		animation: spec-shimmer 1.6s ease-in-out infinite;
	}
	@keyframes spec-shimmer {
		0% { background-position: 100% 0; }
		100% { background-position: -100% 0; }
	}
	.rail { position: absolute; inset: 0; pointer-events: none; will-change: transform; }
	.head { position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: var(--yellow); box-shadow: 0 0 6px rgb(253 231 37 / 0.65); }
</style>
