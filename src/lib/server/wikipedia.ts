import { getJson, enc } from '#lib/server/http.ts';
import type { Wiki } from '#lib/types.ts';

interface WikiResponse {
	extract?: string;
	type?: string;
	content_urls?: { desktop?: { page?: string } };
}

async function fetchSummary(lang: 'id' | 'en', title: string): Promise<Wiki | null> {
	const slug = enc(title.trim().replace(/\s+/g, '_'));
	const d = await getJson<WikiResponse>(
		`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${slug}?redirect=true`,
		6 * 3600_000,
		3000
	);
	if (d?.extract && d.type !== 'disambiguation') {
		return {
			text: d.extract,
			url: d.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${slug}`,
			lang
		};
	}
	return null;
}

/** Ringkasan dari Wikipedia (coba bahasa Indonesia lewat nama ilmiah, lalu nama umum, lalu Inggris). */
export async function summary(latin: string, commonName?: string): Promise<Wiki | null> {
	const idLatin = await fetchSummary('id', latin);
	if (idLatin) return idLatin;

	if (commonName) {
		const idCommon = await fetchSummary('id', commonName);
		if (idCommon) return idCommon;
	}

	return fetchSummary('en', latin);
}
