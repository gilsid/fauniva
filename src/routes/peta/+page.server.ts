import type { PageServerLoad } from './$types';
import { SPECIES, PULAU, bySlug } from '#lib/data/species.ts';
import { FALLBACK } from '#lib/data/fallback.ts';
import { cachedDetail } from '#lib/server/detail.ts';
import { points } from '#lib/server/gbif.ts';

/**
 * Payload dinormalisasi menjadi tabel 74 satwa + satu string padat "lat,lng,idx;..."
 * agar ukuran respons /peta menyusut ~80% dan tidak membebani serializer array bertingkat.
 * Pengambilan GBIF live untuk ?s= dijalankan secara streaming (non-blocking SWR).
 */
export const load: PageServerLoad = async ({ url, setHeaders }) => {
	setHeaders({ 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' });
	const requested = bySlug(url.searchParams.get('s'));
	const pulauParam = url.searchParams.get('pulau') ?? '';
	const initialPulau = (PULAU as readonly string[]).includes(pulauParam) ? pulauParam : '';

	const cachedRequested = requested ? cachedDetail(requested.slug)?.map.points ?? null : null;
	const liveRequestedPoints =
		requested && !cachedRequested
			? points(requested.latin).then((live) => (live.points.length ? live.points.slice(0, 40) : null))
			: null;

	const species = SPECIES.map((s) => ({
		slug: s.slug,
		nama: s.nama,
		tipe: s.tipe,
		pulau: [...s.pulau]
	}));

	const seen = new Set<string>();
	const chunks: string[] = [];

	SPECIES.forEach((s, idx) => {
		const pts =
			requested && s.slug === requested.slug && cachedRequested?.length
				? cachedRequested
				: (FALLBACK[s.slug]?.map?.points ?? []);
		for (const [lat, lng] of pts.slice(0, 25)) {
			const rLat = lat.toFixed(3);
			const rLng = lng.toFixed(3);
			const key = `${lat.toFixed(2)},${lng.toFixed(2)},${idx}`;
			if (seen.has(key)) continue;
			seen.add(key);
			chunks.push(`${rLat},${rLng},${idx}`);
		}
	});

	return {
		species,
		pointsBlob: chunks.join(';'),
		liveRequestedPoints,
		pulauOptions: PULAU,
		initialPulau,
		initialSpecies: requested ? { slug: requested.slug, nama: requested.nama } : null
	};
};
