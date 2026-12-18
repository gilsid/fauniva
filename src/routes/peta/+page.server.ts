import type { PageServerLoad } from './$types';
import { SPECIES, PULAU, bySlug } from '#lib/data/species.ts';
import { FALLBACK } from '#lib/data/fallback.ts';
import { points } from '#lib/server/gbif.ts';
import type { MapPoint } from '#lib/types.ts';

function dedupe(list: MapPoint[]): MapPoint[] {
	const seen = new Set<string>();
	const all: MapPoint[] = [];
	for (const p of list) {
		const key = `${p.lat.toFixed(2)},${p.lng.toFixed(2)},${p.slug}`;
		if (seen.has(key)) continue;
		seen.add(key);
		all.push(p);
	}
	return all;
}

/**
 * Titik peta keseluruhan memakai data kurasi GBIF agar tidak memicu 70+ request paralel
 * (serupa dengan strategi `loadThumbs`). Saat memilih satu satwa (`?s=`), titik live GBIF
 * untuk satwa tersebut ikut dimuat.
 */
export const load: PageServerLoad = async ({ url, setHeaders }) => {
	setHeaders({ 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' });
	const requested = bySlug(url.searchParams.get('s'));
	const pulauParam = url.searchParams.get('pulau') ?? '';
	const initialPulau = (PULAU as readonly string[]).includes(pulauParam) ? pulauParam : '';

	let requestedLive: [number, number][] | null = null;
	if (requested) {
		const live = await points(requested.latin);
		if (live.points.length) requestedLive = live.points;
	}

	const raw = SPECIES.flatMap((s) => {
		const pts =
			requested && s.slug === requested.slug && requestedLive
				? requestedLive
				: (FALLBACK[s.slug]?.map?.points ?? []);
		return pts.slice(0, 25).map(([lat, lng]): MapPoint => ({
			lat, lng, slug: s.slug, nama: s.nama, tipe: s.tipe, pulau: [...s.pulau]
		}));
	});

	return {
		points: dedupe(raw),
		pulauOptions: PULAU,
		initialPulau,
		initialSpecies: requested ? { slug: requested.slug, nama: requested.nama } : null
	};
};
