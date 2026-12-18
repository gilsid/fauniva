export const UA = 'Fauniva/0.1 (tugas multimedia sekolah; ensiklopedia satwa Indonesia)';

type CacheEntry = { exp: number; val: unknown };
const MAX_ENTRIES = 800;
const NEGATIVE_TTL = 60 * 1000;
const cache = new Map<string, CacheEntry>();
// Satu request per URL: stream `thumbs` dan `detail` sering meminta taxon yang sama bersamaan.
const inflight = new Map<string, Promise<unknown>>();

function sweep(now: number): void {
	for (const [key, entry] of cache) if (entry.exp <= now) cache.delete(key);
}

function store(url: string, val: unknown, ttl: number): void {
	const now = Date.now();
	sweep(now);
	if (cache.size >= MAX_ENTRIES) {
		const oldest = cache.keys().next().value;
		if (oldest !== undefined) cache.delete(oldest);
	}
	cache.set(url, { exp: now + ttl, val });
}

/** URL untuk log. Parameter key/token dihapus supaya kredensial tidak masuk log. */
function safeUrl(url: string): string {
	try {
		const u = new URL(url);
		for (const k of ['key', 'api_key', 'token', 'access_token']) u.searchParams.delete(k);
		return u.toString();
	} catch {
		return url;
	}
}

/** GET JSON dengan timeout, cache memori terbatas, dan deduplikasi request bersamaan. Gagal => null. */
export async function getJson<T = unknown>(url: string, ttl = 60 * 60 * 1000, timeout = 8000): Promise<T | null> {
	const hit = cache.get(url);
	if (hit) {
		if (hit.exp > Date.now()) return hit.val as T | null;
		cache.delete(url);
	}

	const running = inflight.get(url);
	if (running) return (await running) as T | null;

	const req = (async (): Promise<unknown> => {
		try {
			const r = await fetch(url, {
				headers: { 'user-agent': UA, accept: 'application/json' },
				signal: AbortSignal.timeout(timeout)
			});
			if (!r.ok) {
				console.error(`[fauniva] upstream HTTP ${r.status}: ${safeUrl(url)}`);
				store(url, null, NEGATIVE_TTL);
				return null;
			}
			const val: unknown = await r.json();
			store(url, val, ttl);
			return val;
		} catch (e) {
			console.error(`[fauniva] upstream gagal: ${safeUrl(url)}`, e instanceof Error ? e.message : e);
			store(url, null, NEGATIVE_TTL);
			return null;
		}
	})();

	inflight.set(url, req);
	try {
		return (await req) as T | null;
	} finally {
		inflight.delete(url);
	}
}

export const enc = encodeURIComponent;
