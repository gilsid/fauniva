<script lang="ts">
	import { spectrogramFromUrl } from '#lib/spectrogram.ts';
	let { src, sono = null, progress = 0, height = 260, status = $bindable('loading') }: {
		src: string; sono?: string | null; progress?: number; height?: number; status?: 'loading' | 'ok' | 'fallback';
	} = $props();
	let canvas = $state<HTMLCanvasElement>();

	$effect(() => {
		const url = src, c = canvas;
		if (!c) return;
		const ac = new AbortController();
		status = 'loading';
		spectrogramFromUrl(url, ac.signal)
			.then((img) => {
				c.width = img.w; c.height = img.h;
				c.getContext('2d')!.putImageData(new ImageData(img.rgba as unknown as Uint8ClampedArray<ArrayBuffer>, img.w, img.h), 0, 0);
				status = 'ok';
			})
			.catch(() => { if (!ac.signal.aborted) status = 'fallback'; });
		return () => ac.abort();
	});
</script>

<div class="wrap" style:height="{height}px">
	<canvas bind:this={canvas} class:off={status !== 'ok'}></canvas>
	{#if status === 'fallback' && sono}
		<img src={sono} alt="Spektrogram rekaman dari Xeno-canto" />
	{:else if status !== 'ok'}
		<div class="plain">{status === 'loading' ? 'Membuat spektrogram…' : 'Spektrogram tidak tersedia untuk rekaman ini'}</div>
	{/if}
	<div class="head" style:left="{progress * 100}%"></div>
</div>

<style>
	.wrap { position: relative; border-radius: 10px; overflow: hidden; background: #440154; }
	canvas, img { display: block; width: 100%; height: 100%; object-fit: fill; }
	.off { display: none; }
	.plain { position: absolute; inset: 0; display: grid; place-items: center; color: var(--panel-dim); font-size: 14px; }
	.head { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--yellow); pointer-events: none; }
</style>
