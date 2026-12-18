import { getJson, enc } from '#lib/server/http.ts';
import type { Recording, Taxon } from '#lib/types.ts';

const BASE = 'https://api.inaturalist.org/v1';

interface TaxaResponse {
	results?: Array<{
		id: number;
		name?: string;
		preferred_common_name?: string | null;
		default_photo?: {
			medium_url?: string;
			url?: string;
			square_url?: string;
			attribution?: string;
			license_code?: string;
		} | null;
	}>;
}

interface SoundsResponse {
	results?: Array<{
		uri?: string;
		place_guess?: string;
		user?: { login?: string };
		sounds?: Array<{ id: number; file_url?: string; license_code?: string; attribution?: string }>;
	}>;
}

/** Foto + id takson dari iNaturalist (gratis, tanpa key; batas wajar: <60 request/menit). */
export async function taxon(latin: string): Promise<Taxon | null> {
	const d = await getJson<TaxaResponse>(`${BASE}/taxa?q=${enc(latin)}&rank=species&per_page=5&locale=id`, 60 * 60 * 1000, 3500);
	const t = d?.results?.find((x) => x.name?.toLowerCase() === latin.toLowerCase()) ?? d?.results?.[0];
	if (!t) return null;
	const p = t.default_photo;
	return {
		id: t.id,
		name: t.name ?? latin,
		common: t.preferred_common_name ?? null,
		photo: p
			? { url: p.medium_url ?? p.url ?? '', square: p.square_url ?? null, attribution: p.attribution ?? null, license: p.license_code ?? null }
			: null
	};
}

/** Rekaman suara dari pengamatan iNaturalist. Hanya yang berlisensi terbuka yang dipakai. */
export async function sounds(taxonId: number, limit = 4): Promise<Recording[]> {
	const d = await getJson<SoundsResponse>(`${BASE}/observations?taxon_id=${taxonId}&sounds=true&quality_grade=research&per_page=15`, 60 * 60 * 1000, 3500);
	const out: Recording[] = [];
	for (const o of d?.results ?? []) {
		for (const s of o.sounds ?? []) {
			if (!s.file_url || !s.license_code) continue;
			out.push({
				id: `inat-${s.id}`, src: s.file_url, sono: null, by: s.attribution ?? o.user?.login ?? null, license: s.license_code,
				pageUrl: o.uri ?? null, source: 'iNaturalist', place: o.place_guess ?? null, type: null, length: null
			});
			if (out.length >= limit) return out;
		}
	}
	return out;
}
