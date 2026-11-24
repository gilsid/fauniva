import type { PageServerLoad } from './$types';
import { SPECIES, PULAU, bySlug } from '#lib/data/species.ts';
import { FALLBACK } from '#lib/data/fallback.ts';
import { loadDetail, loadThumbs } from '#lib/server/detail.ts';

export const load: PageServerLoad = async ({ url, setHeaders }) => {
	// Respons halaman di-cache CDN agar kuota API sumber hemat.
	setHeaders({ 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' });
	const q = (url.searchParams.get('q') ?? '').trim();
	const pulauParam = url.searchParams.get('pulau') ?? '';
	const pulau = (PULAU as readonly string[]).includes(pulauParam) ? pulauParam : '';
	const suara = url.searchParams.get('suara') === '1';
	const needle = q.toLowerCase();
	const list = SPECIES.filter(
		(s) =>
			(!pulau || (s.pulau as string[]).includes(pulau)) &&
			(!suara || !!FALLBACK[s.slug]?.rec) &&
			(!needle || s.nama.toLowerCase().includes(needle) || s.latin.toLowerCase().includes(needle))
	);
	const requested = bySlug(url.searchParams.get('s'));
	const selected = requested && list.some((s) => s.slug === requested.slug) ? requested : (list[0] ?? null);
	// Promise di bawah ini di-stream: kerangka halaman muncul dulu, media menyusul.
	return { list, q, pulau, suara, selected, thumbs: loadThumbs(), detail: selected ? loadDetail(selected) : null };
};
