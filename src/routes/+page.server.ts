import type { PageServerLoad } from './$types';
import { SPECIES, PULAU, bySlug } from '#lib/data/species.ts';
import { FALLBACK } from '#lib/data/fallback.ts';
import { loadDetail, loadThumbs } from '#lib/server/detail.ts';

const TIPE = ['Burung', 'Mamalia'] as const;

export const load: PageServerLoad = async ({ url, setHeaders }) => {
	// Respons halaman di-cache CDN agar kuota API sumber hemat.
	setHeaders({ 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' });
	const q = (url.searchParams.get('q') ?? '').trim();
	const pulauParam = url.searchParams.get('pulau') ?? '';
	const pulau = (PULAU as readonly string[]).includes(pulauParam) ? pulauParam : '';
	const tipeParam = url.searchParams.get('tipe') ?? '';
	const tipe = (TIPE as readonly string[]).includes(tipeParam) ? tipeParam : '';
	const suara = url.searchParams.get('suara') === '1';
	const needle = q.toLowerCase();

	const hasAudio: Record<string, boolean> = Object.fromEntries(
		SPECIES.map((s) => [s.slug, !!FALLBACK[s.slug]?.rec])
	);

	const list = SPECIES.filter(
		(s) =>
			(!pulau || (s.pulau as string[]).includes(pulau)) &&
			(!tipe || s.tipe === tipe) &&
			(!suara || hasAudio[s.slug]) &&
			(!needle || s.nama.toLowerCase().includes(needle) || s.latin.toLowerCase().includes(needle))
	);
	const requested = bySlug(url.searchParams.get('s'));
	const selected = requested && list.some((s) => s.slug === requested.slug) ? requested : (list[0] ?? null);

	// Promise di bawah ini di-stream: kerangka halaman muncul dulu, media menyusul.
	return {
		list,
		totalCount: SPECIES.length,
		q,
		pulau,
		tipe,
		suara,
		selected,
		hasAudio,
		thumbs: loadThumbs(),
		detail: selected ? loadDetail(selected) : null
	};
};
