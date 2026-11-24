import { getJson, enc } from '#lib/server/http.ts';
import type { MapData } from '#lib/types.ts';

interface GbifResponse {
	count?: number;
	results?: Array<{ decimalLatitude?: number; decimalLongitude?: number }>;
}

/** Titik pengamatan di Indonesia dari GBIF (gratis, tanpa key). */
export async function points(latin: string): Promise<MapData> {
	const d = await getJson<GbifResponse>(
		`https://api.gbif.org/v1/occurrence/search?scientificName=${enc(latin)}&country=ID&hasCoordinate=true&hasGeospatialIssue=false&limit=300`,
		6 * 3600_000,
		10000
	);
	const seen = new Set<string>();
	const pts: [number, number][] = [];
	for (const r of d?.results ?? []) {
		const lat = r.decimalLatitude, lng = r.decimalLongitude;
		if (typeof lat !== 'number' || typeof lng !== 'number') continue;
		const k = `${lat.toFixed(2)},${lng.toFixed(2)}`;
		if (seen.has(k)) continue;
		seen.add(k);
		pts.push([lat, lng]);
	}
	return { points: pts, count: d?.count ?? pts.length };
}
