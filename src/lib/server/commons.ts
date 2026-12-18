import { getJson } from '#lib/server/http.ts';
import { stripHtml } from '#lib/format.ts';
import type { Video } from '#lib/types.ts';

interface CommonsResponse {
	query?: {
		pages?: Array<{
			title?: string;
			index?: number;
			imageinfo?: Array<{
				url?: string;
				mime?: string;
				thumburl?: string;
				descriptionurl?: string;
				extmetadata?: { LicenseShortName?: { value?: string }; Artist?: { value?: string } };
			}>;
		}>;
	};
}

/** Video berlisensi terbuka dari Wikimedia Commons (tanpa key). */
export async function videos(latin: string, limit = 2): Promise<Video[]> {
	const p = new URLSearchParams({
		action: 'query', format: 'json', formatversion: '2', generator: 'search',
		gsrsearch: `filetype:video "${latin}"`, gsrnamespace: '6', gsrlimit: String(limit * 3),
		prop: 'imageinfo', iiprop: 'url|mime|size|extmetadata', iiurlwidth: '640',
		iiextmetadatafilter: 'LicenseShortName|Artist'
	});
	const d = await getJson<CommonsResponse>(`https://commons.wikimedia.org/w/api.php?${p}`, 6 * 3600_000, 2500);
	const pages = (d?.query?.pages ?? []).slice().sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
	const out: Video[] = [];
	for (const pg of pages) {
		const i = pg.imageinfo?.[0];
		if (!i?.url || !/^(video\/|application\/ogg)/.test(i.mime ?? '')) continue;
		out.push({
			title: String(pg.title ?? '').replace(/^File:/, ''),
			src: i.url, mime: i.mime === 'application/ogg' ? 'video/ogg' : i.mime!, poster: i.thumburl ?? null, pageUrl: i.descriptionurl ?? '',
			license: i.extmetadata?.LicenseShortName?.value ?? null,
			author: i.extmetadata?.Artist?.value ? stripHtml(i.extmetadata.Artist.value) : null
		});
		if (out.length >= limit) break;
	}
	return out;
}
