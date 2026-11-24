import type { PageServerLoad } from './$types';
import { SPECIES } from '#lib/data/species.ts';
import { loadRecordings } from '#lib/server/detail.ts';
import { shuffle } from '#lib/shuffle.ts';

const CANDIDATES = 5;

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'no-store' });
	const order = shuffle(SPECIES);
	// Cek beberapa kandidat sekaligus; yang pertama punya rekaman menang.
	const probed = await Promise.all(order.slice(0, CANDIDATES).map(async (s) => ({ s, recs: await loadRecordings(s) })));
	const found = probed.find((x) => x.recs.length);
	if (!found) return { question: null };

	const { s, recs } = found;
	const others = shuffle(order.filter((o) => o.slug !== s.slug))
		.sort((a, b) => Number(b.tipe === s.tipe) - Number(a.tipe === s.tipe))
		.slice(0, 3);
	const options = shuffle([s, ...others]).map((o) => ({ slug: o.slug, nama: o.nama }));
	return {
		question: {
			rec: recs[0], answer: s.slug, answerNama: s.nama, answerLatin: s.latin,
			hint: s.pulau.join(', '), options
		}
	};
};
