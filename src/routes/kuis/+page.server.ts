import type { PageServerLoad } from './$types';
import { SPECIES } from '#lib/data/species.ts';
import { FALLBACK } from '#lib/data/fallback.ts';
import * as xc from '#lib/server/xenocanto.ts';
import { XENO_CANTO_API_KEY } from '$app/env/private';
import { shuffle } from '#lib/shuffle.ts';

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'no-store' });
	const withAudio = SPECIES.filter((s) => !!FALLBACK[s.slug]?.rec);
	const pool = withAudio.length >= 4 ? withAudio : SPECIES;
	const [s] = shuffle(pool);
	if (!s) return { question: null };

	// Kuis hanya butuh 1 rekaman: coba Xeno-canto cepat dulu, lalu langsung pakai kurasi fallback bila lambat/kosong.
	const live = await xc.recordings(s.latin, XENO_CANTO_API_KEY, 1);
	const rec = live[0] ?? FALLBACK[s.slug]?.rec ?? null;
	if (!rec) return { question: null };

	const others = shuffle(SPECIES.filter((o) => o.slug !== s.slug))
		.sort((a, b) => Number(b.tipe === s.tipe) - Number(a.tipe === s.tipe))
		.slice(0, 3);
	const options = shuffle([s, ...others]).map((o) => ({ slug: o.slug, nama: o.nama }));
	return {
		question: {
			rec,
			answer: s.slug,
			answerNama: s.nama,
			answerLatin: s.latin,
			hint: s.pulau.join(', '),
			options
		}
	};
};
