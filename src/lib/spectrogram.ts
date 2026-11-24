/** Spektrogram dihitung langsung di browser dari file audio (FFT radix-2 + warna viridis). */
const STOPS: [number, [number, number, number]][] = [
	[0, [68, 1, 84]], [0.25, [59, 82, 139]], [0.5, [33, 144, 140]], [0.75, [93, 200, 99]], [1, [253, 231, 37]]
];
export function viridis(t: number): [number, number, number] {
	t = Math.max(0, Math.min(1, t));
	for (let i = 0; i < STOPS.length - 1; i++) {
		const [t0, a] = STOPS[i], [t1, b] = STOPS[i + 1];
		if (t <= t1) {
			const u = (t - t0) / (t1 - t0);
			return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
		}
	}
	return STOPS[STOPS.length - 1][1];
}

export function fft(re: Float32Array, im: Float32Array): void {
	const n = re.length;
	for (let i = 1, j = 0; i < n; i++) {
		let bit = n >> 1;
		for (; j & bit; bit >>= 1) j ^= bit;
		j ^= bit;
		if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
	}
	for (let len = 2; len <= n; len <<= 1) {
		const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
		for (let i = 0; i < n; i += len) {
			let cr = 1, ci = 0;
			for (let k = 0; k < half; k++) {
				const a = i + k, b = a + half;
				const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
				re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
				const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
			}
		}
	}
}

export interface SpecImage { rgba: Uint8ClampedArray; w: number; h: number }
export function spectrogramFromSamples(
	x: Float32Array, sr: number, opt: { cols?: number; rows?: number; maxHz?: number; fftSize?: number; maxSeconds?: number } = {}
): SpecImage {
	const { cols = 640, rows = 128, maxHz = 8000, fftSize = 1024, maxSeconds = 30 } = opt;
	const n = Math.min(x.length, Math.floor(sr * maxSeconds));
	const nyq = sr / 2;
	const kMax = Math.max(1, Math.floor((Math.min(maxHz, nyq) / nyq) * (fftSize / 2)));
	const hop = n > fftSize ? Math.max(1, Math.floor((n - fftSize) / (cols - 1))) : 1;
	const win = new Float32Array(fftSize).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (fftSize - 1)));
	const re = new Float32Array(fftSize), im = new Float32Array(fftSize);
	const db = new Float32Array(cols * rows);
	let max = -Infinity;
	for (let c = 0; c < cols; c++) {
		const start = c * hop;
		for (let i = 0; i < fftSize; i++) { re[i] = start + i < n ? x[start + i] * win[i] : 0; im[i] = 0; }
		fft(re, im);
		for (let r = 0; r < rows; r++) {
			const k0 = Math.floor((r * kMax) / rows), k1 = Math.max(k0 + 1, Math.floor(((r + 1) * kMax) / rows));
			let p = 0;
			for (let k = k0; k < k1; k++) p = Math.max(p, re[k] * re[k] + im[k] * im[k]);
			const v = 10 * Math.log10(p + 1e-12);
			db[c * rows + r] = v;
			if (v > max) max = v;
		}
	}
	const floor = max - 65;
	const rgba = new Uint8ClampedArray(cols * rows * 4);
	for (let c = 0; c < cols; c++) {
		for (let r = 0; r < rows; r++) {
			const t = Math.pow(Math.max(0, (db[c * rows + r] - floor) / (max - floor)), 1.3);
			const [R, G, B] = viridis(t);
			const o = ((rows - 1 - r) * cols + c) * 4; // frekuensi tinggi di atas
			rgba[o] = R; rgba[o + 1] = G; rgba[o + 2] = B; rgba[o + 3] = 255;
		}
	}
	return { rgba, w: cols, h: rows };
}

async function load(url: string, signal?: AbortSignal): Promise<ArrayBuffer> {
	const res = await fetch(url, { signal });
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	const buf = await res.arrayBuffer();
	if (buf.byteLength > 12_000_000) throw new Error('file terlalu besar');
	return buf;
}

/** Coba ambil langsung; kalau diblokir CORS, lewat proxy /api/audio (hanya host yang diizinkan). */
export async function spectrogramFromUrl(url: string, signal?: AbortSignal): Promise<SpecImage> {
	let buf: ArrayBuffer;
	try { buf = await load(url, signal); } catch (e) {
		if (signal?.aborted) throw e;
		buf = await load(`/api/audio?url=${encodeURIComponent(url)}`, signal);
	}
	const ctx = new AudioContext();
	try {
		const audio = await ctx.decodeAudioData(buf);
		return spectrogramFromSamples(audio.getChannelData(0), audio.sampleRate);
	} finally { void ctx.close(); }
}
