import { XENO_CANTO_API_KEY } from '$app/env/private';
import { SPECIES, type Species } from '#lib/data/species.ts';
import { FALLBACK } from '#lib/data/fallback.ts';
import type { Detail, Recording, Taxon } from '#lib/types.ts';
import * as inat from '#lib/server/inaturalist.ts';
import * as xc from '#lib/server/xenocanto.ts';
import { summary } from '#lib/server/wikipedia.ts';
import { videos } from '#lib/server/commons.ts';
import { points } from '#lib/server/gbif.ts';

const DETAIL_TTL = 6 * 3600_000;
const detailCache = new Map<string, { exp: number; val: Detail }>();
const detailInflight = new Map<string, Promise<Detail>>();

/** Bentuk detail instan dari data kurasi (0ms, tanpa menunggu upstream API). */
export function fallbackDetail(s: Species): Detail | null {
	const fb = FALLBACK[s.slug];
	if (!fb) return null;
	return {
		taxon: fb.photo ? { id: 0, name: s.latin, common: s.nama, photo: fb.photo } : null,
		wiki: fb.wiki,
		recs: fb.rec ? [fb.rec] : [],
		vids: [],
		map: fb.map
	};
}

/** Cek apakah detail live terbaru sudah ada di cache memori server (0ms). */
export function cachedDetail(slug: string): Detail | null {
	const hit = detailCache.get(slug);
	if (!hit) return null;
	if (hit.exp > Date.now()) return hit.val;
	detailCache.delete(slug);
	return null;
}

/** Rekaman suara: Xeno-canto dulu (kalau ada key), lalu iNaturalist, lalu data fallback. */
export async function loadRecordings(s: Species, taxonId?: number | null): Promise<Recording[]> {
	let recs = await xc.recordings(s.latin, XENO_CANTO_API_KEY);
	if (recs.length < 3) {
		const id = taxonId ?? (await inat.taxon(s.latin))?.id;
		if (id) recs = [...recs, ...(await inat.sounds(id))];
	}
	if (!recs.length) {
		const fallback = FALLBACK[s.slug]?.rec;
		if (fallback) recs = [fallback];
	}
	return recs.slice(0, 5);
}

/** Muat detail satwa live secara paralel penuh dengan cache & deduplikasi inflight. */
export async function loadDetail(s: Species): Promise<Detail> {
	const cached = cachedDetail(s.slug);
	if (cached) return cached;

	const running = detailInflight.get(s.slug);
	if (running) return running;

	const req = (async (): Promise<Detail> => {
		const fallback = FALLBACK[s.slug] ?? null;

		const [taxonLive, wikiLive, xcRecs, vids, mapLive] = await Promise.all([
			inat.taxon(s.latin),
			summary(s.latin, s.nama),
			xc.recordings(s.latin, XENO_CANTO_API_KEY),
			videos(s.latin),
			points(s.latin)
		]);

		let recs = xcRecs;
		if (recs.length < 3 && taxonLive?.id) {
			const extra = await inat.sounds(taxonLive.id);
			recs = [...recs, ...extra];
		}
		if (!recs.length && fallback?.rec) recs = [fallback.rec];
		recs = recs.slice(0, 5);

		const taxon: Taxon | null =
			taxonLive ?? (fallback?.photo ? { id: 0, name: s.latin, common: s.nama, photo: fallback.photo } : null);
		const wiki = wikiLive ?? fallback?.wiki ?? null;
		const map = mapLive.points.length ? mapLive : (fallback?.map ?? mapLive);

		const result: Detail = { taxon, wiki, recs, vids, map };
		detailCache.set(s.slug, { exp: Date.now() + DETAIL_TTL, val: result });
		return result;
	})();

	detailInflight.set(s.slug, req);
	try {
		return await req;
	} finally {
		detailInflight.delete(s.slug);
	}
}

/** Thumbnail daftar memakai data fallback supaya cepat, dibatasi hanya untuk daftar yang tampil. */
export function loadThumbs(list: readonly Species[] = SPECIES): Record<string, string> {
	return Object.fromEntries(
		list.map((s) => {
			const photo = FALLBACK[s.slug]?.photo;
			return [s.slug, photo?.square ?? photo?.url ?? ''];
		})
	);
}
