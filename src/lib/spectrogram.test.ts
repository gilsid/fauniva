import { expect, test } from 'bun:test';
import { fft, spectrogramFromSamples, viridis } from './spectrogram.ts';

test('viridis terclamp ke rentang 0..1', () => {
	expect(viridis(-1)).toEqual([68, 1, 84]);
	expect(viridis(2)).toEqual([253, 231, 37]);
});

test('FFT radix-2 menemukan puncak pada frekuensi murni', () => {
	const n = 64, k = 8;
	const re = new Float32Array(n), im = new Float32Array(n);
	for (let i = 0; i < n; i++) re[i] = Math.cos((2 * Math.PI * k * i) / n);
	fft(re, im);
	let peak = 0;
	for (let i = 1; i < n / 2; i++) if (re[i] ** 2 + im[i] ** 2 > re[peak] ** 2 + im[peak] ** 2) peak = i;
	expect(peak).toBe(k);
});

test('spektrogram menghasilkan gambar RGBA sesuai ukuran', () => {
	const sr = 8000, x = new Float32Array(sr).map((_, i) => Math.sin((2 * Math.PI * 440 * i) / sr));
	const img = spectrogramFromSamples(x, sr, { cols: 32, rows: 16, fftSize: 256 });
	expect(img.w).toBe(32);
	expect(img.h).toBe(16);
	expect(img.rgba.length).toBe(32 * 16 * 4);
	expect(img.rgba[3]).toBe(255);
});
