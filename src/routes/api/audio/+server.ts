import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { UA } from '#lib/server/http.ts';

// Proxy audio dengan cache LRU memori + deduplikasi in-flight + dukungan Range (206)
// agar <audio> dan Spectrogram tidak mengunduh berkas yang sama dua kali dari server sumber.
const ALLOW = ['xeno-canto.org', 'static.inaturalist.org', 'inaturalist-open-data.s3.amazonaws.com', 'upload.wikimedia.org'];
const MAX_ALLOWED_BYTES = 12_000_000;
const MAX_CACHE_ENTRY_BYTES = 6_000_000;
const MAX_CACHE_TOTAL_BYTES = 24_000_000;
const CACHE_TTL_MS = 6 * 3600_000;
const CACHE_CONTROL = 'public, max-age=604800, immutable';

interface CachedAudio {
	exp: number;
	contentType: string;
	bytes: Uint8Array;
}

const audioCache = new Map<string, CachedAudio>();
const audioInflight = new Map<string, Promise<CachedAudio | null>>();
let cachedTotalBytes = 0;

function getCachedAudio(key: string): CachedAudio | null {
	const hit = audioCache.get(key);
	if (!hit) return null;
	if (hit.exp <= Date.now()) {
		audioCache.delete(key);
		cachedTotalBytes -= hit.bytes.byteLength;
		return null;
	}
	audioCache.delete(key);
	audioCache.set(key, hit);
	return hit;
}

function setCachedAudio(key: string, entry: CachedAudio): void {
	const size = entry.bytes.byteLength;
	if (size > MAX_CACHE_ENTRY_BYTES) return;
	const existing = audioCache.get(key);
	if (existing) {
		audioCache.delete(key);
		cachedTotalBytes -= existing.bytes.byteLength;
	}
	while (cachedTotalBytes + size > MAX_CACHE_TOTAL_BYTES && audioCache.size > 0) {
		const oldestKey = audioCache.keys().next().value;
		if (!oldestKey) break;
		const oldest = audioCache.get(oldestKey);
		audioCache.delete(oldestKey);
		if (oldest) cachedTotalBytes -= oldest.bytes.byteLength;
	}
	audioCache.set(key, entry);
	cachedTotalBytes += size;
}

function respondFromBuffer(entry: CachedAudio, rangeHeader: string | null): Response {
	const total = entry.bytes.byteLength;
	const baseHeaders: Record<string, string> = {
		'content-type': entry.contentType,
		'accept-ranges': 'bytes',
		'cache-control': CACHE_CONTROL
	};

	if (rangeHeader) {
		const m = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
		if (m && (m[1] !== '' || m[2] !== '')) {
			let start: number;
			let end: number;
			if (m[1] === '') {
				const suffix = Number(m[2]);
				start = Math.max(0, total - suffix);
				end = total - 1;
			} else {
				start = Number(m[1]);
				end = m[2] === '' ? total - 1 : Math.min(total - 1, Number(m[2]));
			}
			if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
				return new Response(null, {
					status: 416,
					headers: { 'content-range': `bytes */${total}` }
				});
			}
			const slice = entry.bytes.subarray(start, end + 1);
			return new Response(slice.slice(), {
				status: 206,
				headers: {
					...baseHeaders,
					'content-length': String(slice.byteLength),
					'content-range': `bytes ${start}-${end}/${total}`
				}
			});
		}
	}

	return new Response(entry.bytes.slice(), {
		status: 200,
		headers: {
			...baseHeaders,
			'content-length': String(total)
		}
	});
}

export const GET: RequestHandler = async ({ url, request, fetch }) => {
	let target: URL;
	try {
		target = new URL(url.searchParams.get('url') ?? '');
	} catch {
		error(400, 'url tidak valid');
	}
	if (target.protocol !== 'https:' || !ALLOW.some((h) => target.hostname === h || target.hostname.endsWith(`.${h}`))) {
		error(403, 'host tidak diizinkan');
	}

	const key = target.toString();
	const rangeHeader = request.headers.get('range');
	const cached = getCachedAudio(key);
	if (cached) return respondFromBuffer(cached, rangeHeader);

	const running = audioInflight.get(key);
	if (running) {
		const entry = await running;
		if (entry) return respondFromBuffer(entry, rangeHeader);
		error(502, 'sumber audio tidak bisa dibuka');
	}

	let resolveInflight!: (val: CachedAudio | null) => void;
	const inflightPromise = new Promise<CachedAudio | null>((res) => {
		resolveInflight = res;
	});
	audioInflight.set(key, inflightPromise);

	let settled = false;
	const finish = (val: CachedAudio | null) => {
		if (settled) return;
		settled = true;
		audioInflight.delete(key);
		resolveInflight(val);
	};

	try {
		const r = await fetch(target, { headers: { 'user-agent': UA } }).catch(() => null);
		if (!r?.ok || !r.body) {
			finish(null);
			error(502, 'sumber audio tidak bisa dibuka');
		}

		const declaredLen = Number(r.headers.get('content-length') ?? 0);
		if (declaredLen > MAX_ALLOWED_BYTES) {
			finish(null);
			error(413, 'file terlalu besar');
		}

		const contentType = r.headers.get('content-type') ?? 'audio/mpeg';

		// Berkas besar (>6 MB) langsung di-stream tanpa menyita RAM server.
		if (declaredLen > MAX_CACHE_ENTRY_BYTES) {
			finish(null);
			return new Response(r.body, {
				headers: {
					'content-type': contentType,
					'cache-control': CACHE_CONTROL
				}
			});
		}

		const buf = new Uint8Array(await r.arrayBuffer());
		if (buf.byteLength > MAX_ALLOWED_BYTES) {
			finish(null);
			error(413, 'file terlalu besar');
		}
		const entry: CachedAudio = { exp: Date.now() + CACHE_TTL_MS, contentType, bytes: buf };
		setCachedAudio(key, entry);
		finish(entry);
		return respondFromBuffer(entry, rangeHeader);
	} catch (e) {
		finish(null);
		throw e;
	}
};
