import type { PageServerLoad } from './$types';
import { SPECIES, PULAU } from '#lib/data/species.ts';
import { FALLBACK } from '#lib/data/fallback.ts';
import { points } from '#lib/server/gbif.ts';
import type { MapPoint } from '#lib/types.ts';

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' });
	const perSpecies = await Promise.all(
		SPECIES.map(async (s) => {
			const live = await points(s.latin);
			const data = live.points.length ? live : (FALLBACK[s.slug]?.map ?? live);
			return data.points.slice(0, 60).map(([lat, lng]): MapPoint => ({
				lat, lng, slug: s.slug, nama: s.nama, tipe: s.tipe, pulau: [...s.pulau]
			}));
		})
	);

	const seen = new Set<string>();
	const all: MapPoint[] = [];
	for (const p of perSpecies.flat()) {
		const key = `${p.lat.toFixed(2)},${p.lng.toFixed(2)},${p.slug}`;
		if (seen.has(key)) continue;
		seen.add(key);
		all.push(p);
	}

	return { points: all, pulauOptions: PULAU };
};
