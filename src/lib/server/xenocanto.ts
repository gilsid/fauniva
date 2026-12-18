import { getJson, enc } from '#lib/server/http.ts';
import type { Recording } from '#lib/types.ts';

const https = (u?: string | null) => (u ? (u.startsWith('//') ? `https:${u}` : u.replace(/^http:/, 'https:')) : null);

interface XcResponse {
	recordings?: Array<{
		id: number;
		file?: string;
		sono?: { large?: string; med?: string } | null;
		rec?: string;
		lic?: string;
		url?: string;
		loc?: string;
		cnt?: string;
		type?: string;
		length?: string;
	}>;
}

/** Xeno-canto API v3. Wajib pakai key (gratis): https://xeno-canto.org/account */
export async function recordings(latin: string, key: string | undefined, limit = 4): Promise<Recording[]> {
	if (!key) return [];
	const [gen, sp] = latin.toLowerCase().split(' ');
	const base = `https://xeno-canto.org/api/3/recordings?key=${enc(key)}&per_page=${limit * 3}&query=`;
	// coba kualitas A dulu, kalau kosong ambil semua kualitas
	let d = await getJson<XcResponse>(base + enc(`gen:${gen} sp:${sp} q:A`), 60 * 60 * 1000, 3500);
	if (!d?.recordings?.length) d = await getJson<XcResponse>(base + enc(`gen:${gen} sp:${sp}`), 60 * 60 * 1000, 3500);
	return (d?.recordings ?? []).slice(0, limit).map((r): Recording => ({
		id: `xc-${r.id}`,
		src: https(r.file) ?? `https://xeno-canto.org/${r.id}/download`,
		sono: https(r.sono?.large ?? r.sono?.med ?? null),
		by: r.rec ?? null,
		license: r.lic ?? null,
		pageUrl: https(r.url) ?? `https://xeno-canto.org/${r.id}`,
		source: 'Xeno-canto',
		place: [r.loc, r.cnt].filter(Boolean).join(', ') || null,
		type: r.type ?? null,
		length: r.length ?? null
	}));
}
