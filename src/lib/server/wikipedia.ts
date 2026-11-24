import { getJson, enc } from '#lib/server/http.ts';
import type { Wiki } from '#lib/types.ts';

interface WikiResponse {
	extract?: string;
	type?: string;
	content_urls?: { desktop?: { page?: string } };
}

/** Ringkasan dari Wikipedia (coba bahasa Indonesia dulu, lalu Inggris). */
export async function summary(latin: string): Promise<Wiki | null> {
	const slug = enc(latin.replace(/ /g, '_'));
	for (const lang of ['id', 'en']) {
		const d = await getJson<WikiResponse>(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${slug}?redirect=true`, 6 * 3600_000);
		if (d?.extract && d.type !== 'disambiguation') {
			return { text: d.extract, url: d.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${slug}`, lang };
		}
	}
	return null;
}
