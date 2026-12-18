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

// Tabel lookup warna Viridis 256-level (hindari pemanggilan viridis & Math.pow 80k+ kali per render).
const VIRIDIS_LUT = new Uint8ClampedArray(256 * 3);
for (let i = 0; i < 256; i++) {
	const [r, g, b] = viridis(Math.pow(i / 255, 1.3));
	VIRIDIS_LUT[i * 3] = Math.round(r);
	VIRIDIS_LUT[i * 3 + 1] = Math.round(g);
	VIRIDIS_LUT[i * 3 + 2] = Math.round(b);
}

const HANN_CACHE = new Map<number, Float32Array>();
function hannWindow(size: number): Float32Array {
	let w = HANN_CACHE.get(size);
	if (!w) {
		w = new Float32Array(size);
		for (let i = 0; i < size; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1));
		HANN_CACHE.set(size, w);
	}
	return w;
}

export function fft(re: Float32Array, im: Float32Array): void {
	const n = re.length;
	for (let i = 1, j = 0; i < n; i++) {
		let bit = n >> 1;
		for (; j & bit; bit >>= 1) j ^= bit;
		j ^= bit;
		if (i < j) {
			const tr = re[i]; re[i] = re[j]; re[j] = tr;
			const ti = im[i]; im[i] = im[j]; im[j] = ti;
		}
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
interface SpecOptions { cols?: number; rows?: number; maxHz?: number; fftSize?: number; maxSeconds?: number }

function paintRgba(db: Float32Array, cols: number, rows: number, max: number): Uint8ClampedArray {
	const floor = max - 65;
	const invSpan = 255 / (max - floor || 1);
	const rgba = new Uint8ClampedArray(cols * rows * 4);
	for (let c = 0; c < cols; c++) {
		const colOff = c * rows;
		for (let r = 0; r < rows; r++) {
			const raw = (db[colOff + r] - floor) * invSpan;
			const idx = raw <= 0 ? 0 : raw >= 255 ? 255 : raw | 0;
			const lutOff = idx * 3;
			const o = ((rows - 1 - r) * cols + c) * 4; // frekuensi tinggi di atas
			rgba[o] = VIRIDIS_LUT[lutOff];
			rgba[o + 1] = VIRIDIS_LUT[lutOff + 1];
			rgba[o + 2] = VIRIDIS_LUT[lutOff + 2];
			rgba[o + 3] = 255;
		}
	}
	return rgba;
}

export function spectrogramFromSamples(x: Float32Array, sr: number, opt: SpecOptions = {}): SpecImage {
	const { cols = 640, rows = 128, maxHz = 8000, fftSize = 1024, maxSeconds = 30 } = opt;
	const n = Math.min(x.length, Math.floor(sr * maxSeconds));
	const nyq = sr / 2;
	const kMax = Math.max(1, Math.floor((Math.min(maxHz, nyq) / nyq) * (fftSize / 2)));
	const hop = n > fftSize ? Math.max(1, Math.floor((n - fftSize) / (cols - 1))) : 1;
	const win = hannWindow(fftSize);
	const re = new Float32Array(fftSize), im = new Float32Array(fftSize);
	const db = new Float32Array(cols * rows);
	let max = -Infinity;

	for (let c = 0; c < cols; c++) {
		const start = c * hop;
		for (let i = 0; i < fftSize; i++) {
			re[i] = start + i < n ? x[start + i] * win[i] : 0;
			im[i] = 0;
		}
		fft(re, im);
		const colOff = c * rows;
		for (let r = 0; r < rows; r++) {
			const k0 = Math.floor((r * kMax) / rows), k1 = Math.max(k0 + 1, Math.floor(((r + 1) * kMax) / rows));
			let p = 0;
			for (let k = k0; k < k1; k++) {
				const mag = re[k] * re[k] + im[k] * im[k];
				if (mag > p) p = mag;
			}
			const v = 10 * Math.log10(p + 1e-12);
			db[colOff + r] = v;
			if (v > max) max = v;
		}
	}

	return { rgba: paintRgba(db, cols, rows, max), w: cols, h: rows };
}

const yieldFrame = () => new Promise<void>((r) => setTimeout(r, 0));

/** Versi non-blocking yang memberi jeda tiap 80 kolom agar scroll/tap di HP tetap 60fps tanpa freeze. */
async function spectrogramFromSamplesAsync(
	x: Float32Array,
	sr: number,
	opt: SpecOptions,
	signal?: AbortSignal
): Promise<SpecImage> {
	const { cols = 480, rows = 96, maxHz = 8000, fftSize = 1024, maxSeconds = 20 } = opt;
	const n = Math.min(x.length, Math.floor(sr * maxSeconds));
	const nyq = sr / 2;
	const kMax = Math.max(1, Math.floor((Math.min(maxHz, nyq) / nyq) * (fftSize / 2)));
	const hop = n > fftSize ? Math.max(1, Math.floor((n - fftSize) / (cols - 1))) : 1;
	const win = hannWindow(fftSize);
	const re = new Float32Array(fftSize), im = new Float32Array(fftSize);
	const db = new Float32Array(cols * rows);
	let max = -Infinity;

	for (let c = 0; c < cols; c++) {
		if (c > 0 && c % 80 === 0) {
			await yieldFrame();
			if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
		}
		const start = c * hop;
		for (let i = 0; i < fftSize; i++) {
			re[i] = start + i < n ? x[start + i] * win[i] : 0;
			im[i] = 0;
		}
		fft(re, im);
		const colOff = c * rows;
		for (let r = 0; r < rows; r++) {
			const k0 = Math.floor((r * kMax) / rows), k1 = Math.max(k0 + 1, Math.floor(((r + 1) * kMax) / rows));
			let p = 0;
			for (let k = k0; k < k1; k++) {
				const mag = re[k] * re[k] + im[k] * im[k];
				if (mag > p) p = mag;
			}
			const v = 10 * Math.log10(p + 1e-12);
			db[colOff + r] = v;
			if (v > max) max = v;
		}
	}

	return { rgba: paintRgba(db, cols, rows, max), w: cols, h: rows };
}

// Cache LRU memori di browser agar pindah rekaman / kembali ke satwa sebelumnya tampil instan (0ms).
const MAX_CACHE = 32;
const specCache = new Map<string, SpecImage>();

export function hasCachedSpectrogram(url: string): boolean {
	return specCache.has(url);
}

function getCached(url: string): SpecImage | null {
	const hit = specCache.get(url);
	if (!hit) return null;
	specCache.delete(url);
	specCache.set(url, hit);
	return hit;
}

function setCached(url: string, img: SpecImage): void {
	if (specCache.size >= MAX_CACHE) {
		const oldest = specCache.keys().next().value;
		if (oldest !== undefined) specCache.delete(oldest);
	}
	specCache.set(url, img);
}

// Host yang diketahui tidak mengirim header CORS langsung memakai proxy /api/audio agar tidak buang 1 round-trip gagal.
function preferProxy(url: string): boolean {
	try {
		const host = new URL(url).hostname;
		return host === 'xeno-canto.org' || host.endsWith('.xeno-canto.org');
	} catch {
		return false;
	}
}

async function load(url: string, signal?: AbortSignal): Promise<ArrayBuffer> {
	const res = await fetch(url, { signal });
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	const buf = await res.arrayBuffer();
	if (buf.byteLength > 12_000_000) throw new Error('file terlalu besar');
	return buf;
}

/** Coba ambil spektrogram (dengan cache memori, proxy non-CORS, dan FFT chunked non-blocking). */
export async function spectrogramFromUrl(url: string, signal?: AbortSignal): Promise<SpecImage> {
	const cached = getCached(url);
	if (cached) return cached;

	const proxyUrl = `/api/audio?url=${encodeURIComponent(url)}`;
	let buf: ArrayBuffer;
	if (preferProxy(url)) {
		buf = await load(proxyUrl, signal);
	} else {
		try {
			buf = await load(url, signal);
		} catch (e) {
			if (signal?.aborted) throw e;
			buf = await load(proxyUrl, signal);
		}
	}
	if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');

	const ctx = new AudioContext();
	try {
		const audio = await ctx.decodeAudioData(buf);
		if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
		const img = await spectrogramFromSamplesAsync(
			audio.getChannelData(0),
			audio.sampleRate,
			{ cols: 480, rows: 96, maxSeconds: 20 },
			signal
		);
		setCached(url, img);
		return img;
	} finally {
		void ctx.close();
	}
}
