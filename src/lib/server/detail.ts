import { XENO_CANTO_API_KEY } from '$app/env/private';
import { SPECIES, type Species } from '#lib/data/species.ts';
import { FALLBACK } from '#lib/data/fallback.ts';
import type { Detail, Recording, Taxon } from '#lib/types.ts';
import * as inat from '#lib/server/inaturalist.ts';
import * as xc from '#lib/server/xenocanto.ts';
import { summary } from '#lib/server/wikipedia.ts';
import { videos } from '#lib/server/commons.ts';
import { points } from '#lib/server/gbif.ts';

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

/** Muat detail satwa secara paralel penuh (tanpa waterfall menunggu iNaturalist dulu). */
export async function loadDetail(s: Species): Promise<Detail> {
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

	return { taxon, wiki, recs, vids, map };
}

/** Thumbnail daftar memakai data fallback supaya cepat, tanpa menunggu iNaturalist. */
export function loadThumbs(): Record<string, string> {
	return Object.fromEntries(
		SPECIES.map((s) => {
			const photo = FALLBACK[s.slug]?.photo;
			return [s.slug, photo?.square ?? photo?.url ?? ''];
		})
	);
}
